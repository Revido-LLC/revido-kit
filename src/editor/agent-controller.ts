import { Extension, type Editor } from "@tiptap/core";
import { Fragment, Slice, type Node } from "@tiptap/pm/model";
import { Plugin, PluginKey } from "@tiptap/pm/state";
import type { Transaction } from "@tiptap/pm/state";
import { Decoration, DecorationSet } from "@tiptap/pm/view";
import type { AgentCommand, AgentResult, AgentActionContext } from "../agent/types";
import type { AgentProposalEvent } from "../agent/proposal";
import { fromMarkdown } from "./codec/from-markdown";
import { validateRichDoc, type RichDoc } from "./codec/schema";
import { withBlockIds } from "./extensions/block-ids";

type Actor = AgentCommand["actor"];
interface Range { from: number; to: number; inline: boolean; blockId?: string; blockIds?: string[]; missing?: boolean }
interface Preview extends Range { id: string; text: string }
function mapRange<T extends Range>(range: T, tr: Transaction): T {
  const from = tr.mapping.map(range.from, 1);
  return { ...range, from, to: range.from === range.to ? from : Math.max(from, tr.mapping.map(range.to, -1)) };
}
function trackBlocks(range: Range, doc: Node): Range {
  const ids = new Set(range.blockIds);
  if (range.blockId) ids.add(range.blockId);
  const from = Math.min(range.from, doc.content.size);
  const to = Math.min(range.to, doc.content.size);
  if (from === to) {
    const point = doc.resolve(from);
    for (let depth = 1; depth <= point.depth; depth++) {
      const id = point.node(depth).attrs.blockId;
      if (typeof id === "string") ids.add(id);
    }
  } else {
    doc.nodesBetween(from, to, (node) => { if (typeof node.attrs.blockId === "string") ids.add(node.attrs.blockId); });
  }
  return { ...range, blockIds: [...ids] };
}
const previewKey = new PluginKey<Preview[]>("kit-agent-previews");
const agentMeta = "kit-agent-edit";
/** Suggestions are transient marks: canonical JSON never saves an unaccepted edit. */
export const editorAgentDecorations = Extension.create({
  name: "kitAgentPreviews",
  addProseMirrorPlugins() {
    return [new Plugin<Preview[]>({
      key: previewKey,
      state: {
        init: () => [],
        apply: (tr, previews) => tr.getMeta(previewKey) ?? previews.map((preview) => mapRange(preview, tr)),
      },
      props: { decorations(state) {
        const decorations = (previewKey.getState(state) ?? []).flatMap((preview) => {
          const insert = Decoration.widget(preview.to, () => {
            const mark = document.createElement("mark");
            mark.dataset.agentSuggestion = "insert";
            mark.className = "rounded-sm bg-success-subtle text-foreground";
            mark.textContent = preview.text;
            return mark;
          }, { key: `${preview.id}:${preview.text}`, side: 1 });
          return preview.from < preview.to ? [Decoration.inline(preview.from, preview.to, { "data-agent-suggestion": "delete", class: "bg-destructive-subtle text-foreground line-through" }), insert] : [insert];
        });
        return DecorationSet.create(state.doc, decorations);
      } },
    })];
  },
});

export interface EditorAgentOptions {
  onComment?: (anchor: { from: number; to: number; text: string; comment: string; command: AgentCommand }) => Promise<void> | void;
  onProposalDecision?: (event: AgentProposalEvent) => Promise<void> | void;
}
interface Proposal { id: string; command: AgentCommand; range: Range; doc?: RichDoc; comment?: string; preview: string; expected?: string; note?: string }
export interface EditorAgentSnapshot { writing: boolean; proposals: { id: string; preview: string; note?: string; actor: Actor }[] }
const record = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);
function payload(value: unknown): RichDoc {
  if (!record(value)) throw new Error("Content requires Markdown or JSON");
  if (Object.keys(value).length !== 1) throw new Error("Content requires exactly one format");
  let raw: unknown;
  if (Object.hasOwn(value, "markdown")) {
    if (typeof value.markdown !== "string") throw new Error("Markdown must be a string");
    raw = fromMarkdown(value.markdown);
  } else if (Object.hasOwn(value, "json")) raw = value.json;
  else throw new Error("Content requires Markdown or JSON");
  const result = validateRichDoc(raw);
  if (!result.ok) throw new Error(result.reason);
  return withBlockIds(result.doc);
}
const docText = (doc: RichDoc) => doc.content.map((node) => {
  const text = (value: typeof node): string => value.text ?? value.content?.map(text).join("") ?? "";
  return text(node);
}).join("\n");
function quoteRanges(node: Node, pos: number, quote: string): Range[] {
  const ranges: Range[] = [];
  const check = (block: Node, position: number) => {
    if (!block.isTextblock) return;
    const text = block.textBetween(0, block.content.size, "", "\uFFFC");
    for (let offset = text.indexOf(quote); offset >= 0; offset = text.indexOf(quote, offset + 1)) ranges.push({ from: position + 1 + offset, to: position + 1 + offset + quote.length, inline: true, blockId: block.attrs.blockId });
  };
  check(node, pos);
  if (!node.isTextblock) node.descendants((child, offset) => check(child, pos + 1 + offset));
  return ranges;
}

/** In-memory editor adapter only. Apps own permission checks, persistence and comment records. */
export class EditorAgentController {
  private active = true;
  private proposals = new Map<string, Proposal>();
  private streams = new Map<string, { markdown: string; range: Range; humanChanged: boolean }>();
  private typed = new Map<string, number>();
  private listeners = new Set<() => void>();
  private pending = new Set<string>();
  private version = 0;
  private state: EditorAgentSnapshot = { writing: false, proposals: [] };
  constructor(private editor: Editor, private options: EditorAgentOptions = {}, autoMount = true) {
    this.active = false;
    if (autoMount) this.mount();
  }
  mount() { if (!this.active) { this.active = true; this.editor.on("transaction", this.transaction); } }
  updateOptions(options: EditorAgentOptions) { this.options = options; }
  getVersion = () => this.version;
  snapshot = () => this.state;
  subscribe = (listener: () => void) => { this.listeners.add(listener); return () => this.listeners.delete(listener); };
  private transaction = ({ transaction }: { transaction: import("@tiptap/pm/state").Transaction }) => {
    if (!transaction.docChanged) return;
    this.version++;
    for (const proposal of this.proposals.values()) proposal.range = trackBlocks(mapRange(proposal.range, transaction), transaction.doc);
    // Keep original IDs and add new intersecting blocks as a selection moves/splits.
    for (const stream of this.streams.values()) stream.range = trackBlocks(mapRange(stream.range, transaction), transaction.doc);
    if (transaction.getMeta(agentMeta) || transaction.getMeta("kit-block-ids")) return;
    const previous = new Map<string, string>();
    transaction.before.descendants((node) => { if (node.attrs.blockId) previous.set(node.attrs.blockId, node.textContent); });
    const current = new Map<string, string>();
    transaction.doc.descendants((node) => { if (node.attrs.blockId) current.set(node.attrs.blockId, node.textContent); });
    const changed = new Set([...previous.keys(), ...current.keys()].filter((id) => previous.get(id) !== current.get(id)));
    for (const id of changed) this.typed.set(id, Date.now());
    for (const stream of this.streams.values()) if (stream.range.blockIds?.some((id) => changed.has(id))) stream.humanChanged = true;
  };
  private publish() {
    this.state = { writing: Boolean(this.streams.size), proposals: [...this.proposals.values()].map((proposal) => ({ id: proposal.id, preview: proposal.preview, note: proposal.note, actor: proposal.command.actor })) };
    if (!this.editor.isDestroyed) this.editor.view.dispatch(this.editor.state.tr.setMeta(previewKey, [...this.proposals.values()].map((proposal) => ({ ...proposal.range, id: proposal.id, text: proposal.preview }))).setMeta("addToHistory", false));
    this.listeners.forEach((listener) => listener());
  }
  private range(args: Record<string, unknown>, action: string): Range {
    const doc = this.editor.state.doc;
    const end = { from: doc.content.size, to: doc.content.size, inline: false };
    if (action === "editor.appendSection") return end;
    const at = action === "editor.insert" && record(args.at) ? args.at : { type: "block", blockId: args.blockId, quote: args.quote };
    if (at.type === "end") return end;
    if (at.type === "selection") {
      const { from, to, $from } = this.editor.state.selection;
      return { from, to, inline: true, blockId: $from.parent.attrs.blockId };
    }
    if (at.type !== "block" || typeof at.blockId !== "string" || !at.blockId) throw new Error("A block anchor requires blockId");
    let found: { node: Node; pos: number } | null = null;
    doc.descendants((node, pos) => { if (node.attrs.blockId === at.blockId) found = { node, pos }; });
    let range: Range | null = null;
    if (typeof at.quote === "string" && at.quote) {
      let anchorMatches: Range[] = [];
      if (found) { const block = found as { node: Node; pos: number }; anchorMatches = quoteRanges(block.node, block.pos, at.quote); }
      if (anchorMatches.length === 1) range = anchorMatches[0]!;
      // A quote still locates a renamed/split block; never guess a duplicate quote.
      if (!range && !anchorMatches.length) {
        const matches: Range[] = [];
        doc.descendants((node, pos) => { if (node.isTextblock) matches.push(...quoteRanges(node, pos, at.quote as string)); });
        if (matches.length === 1) range = matches[0]!;
      }
      if (range && action === "editor.insert") range = { ...range, from: at.placement === "before" ? range.from : range.to, to: at.placement === "before" ? range.from : range.to };
    } else if (found && action === "editor.insert") {
      const block = found as { node: Node; pos: number };
      const pos = at.placement === "before" ? block.pos : block.pos + block.node.nodeSize;
      range = { from: pos, to: pos, inline: false, blockId: String(block.node.attrs.blockId) };
    }
    return range ?? { ...end, missing: true };
  }
  private async apply(proposal: Proposal): Promise<AgentResult> {
    if (!this.active || this.editor.isDestroyed) return { status: "failed", reason: "unmounted" };
    if (!this.editor.isEditable) return { status: "failed", reason: "read-only" };
    if (proposal.expected !== undefined && this.editor.state.doc.textBetween(proposal.range.from, proposal.range.to, " ") !== proposal.expected) return { status: "failed", reason: "changed-range" };
    try {
      if (proposal.comment !== undefined) {
        if (!this.options.onComment) return { status: "failed", reason: "comment-handler-unavailable" };
        await this.options.onComment({ ...proposal.range, text: this.editor.state.doc.textBetween(proposal.range.from, proposal.range.to, " "), comment: proposal.comment, command: proposal.command });
        if (!this.active || this.editor.isDestroyed) return { status: "failed", reason: "unmounted" };
      } else if (proposal.doc) {
        const nodes = proposal.doc.content.map((node) => this.editor.schema.nodeFromJSON(node));
        const singleParagraph = proposal.range.inline && nodes.length === 1 && nodes[0]?.type.name === "paragraph";
        const slice = singleParagraph ? new Slice(nodes[0]!.content, 0, 0) : new Slice(Fragment.fromArray(nodes), proposal.range.inline ? 1 : 0, proposal.range.inline ? 1 : 0);
        this.editor.view.dispatch(this.editor.state.tr.replaceRange(proposal.range.from, proposal.range.to, slice).setMeta(agentMeta, true));
      }
      return { status: "applied", version: this.version };
    } catch (error) { return { status: "failed", reason: error instanceof Error ? error.message : "editor-transaction-failed" }; }
  }
  async run(args: unknown, context: AgentActionContext): Promise<AgentResult> {
    if (!this.active || this.editor.isDestroyed || context.signal.aborted) return { status: "failed", reason: "unmounted" };
    if (!this.editor.isEditable) return { status: "failed", reason: "read-only" };
    const { command, decision } = context;
    try {
      if (!record(args)) throw new Error("Action arguments must be an object");
      if (!["editor.insert", "editor.replaceRange", "editor.appendSection", "editor.commentOnRange"].includes(command.action)) throw new Error("Unknown editor action");
      let range = trackBlocks(this.range(args, command.action), this.editor.state.doc);
      let doc: RichDoc | undefined;
      let comment: string | undefined;
      let streamCollision = false;
      if (command.action === "editor.commentOnRange") {
        if (typeof args.comment !== "string" || !args.comment) throw new Error("Comment must be non-empty text");
        comment = args.comment;
      } else doc = payload(args.content);
      if (record(args.stream)) {
        if (command.action !== "editor.insert" || typeof args.stream.id !== "string" || !args.stream.id || !record(args.content) || typeof args.content.markdown !== "string") throw new Error("Streaming requires an insert with Markdown and a stream ID");
        const previous = this.streams.get(args.stream.id);
        const stream = { markdown: (previous?.markdown ?? "") + args.content.markdown, range: previous?.range ?? range, humanChanged: previous?.humanChanged ?? false };
        range = stream.range;
        streamCollision = stream.humanChanged;
        if (!args.stream.complete) { this.streams.set(args.stream.id, stream); this.publish(); return { status: "proposed", reason: "streaming", proposalId: args.stream.id, version: this.version }; }
        this.streams.delete(args.stream.id);
        doc = payload({ markdown: stream.markdown });
      }
      const typing = streamCollision || range.blockIds?.some((id) => Date.now() - (this.typed.get(id) ?? -Infinity) < 2000);
      const reason = range.missing ? "missing-anchor" : typing ? "typing" : decision === "requireApproval" ? "approval-required" : "policy";
      const proposal: Proposal = { id: command.id, command, range, doc, comment, preview: comment ?? (doc ? docText(doc) : ""), ...(range.from !== range.to ? { expected: this.editor.state.doc.textBetween(range.from, range.to, " ") } : {}), ...(range.missing ? { note: "The original anchor is missing or ambiguous. This suggestion is appended at the end for review." } : {}) };
      if (decision === "deny") return { status: "rejected", reason: "denied" };
      if (decision === "apply" && !range.missing && !typing) { const result = await this.apply(proposal); this.publish(); return result; }
      this.proposals.set(proposal.id, proposal);
      this.publish();
      return { status: "proposed", proposalId: proposal.id, reason, version: this.version };
    } catch (error) { return { status: "rejected", reason: error instanceof Error ? error.message : "invalid-editor-payload" }; }
  }
  async accept(id: string, actor: Actor): Promise<AgentResult> {
    const proposal = this.proposals.get(id);
    if (!proposal) return { status: "failed", reason: "proposal-unavailable" };
    if (actor.kind !== "user") return { status: "rejected", reason: "human-approval-required" };
    if (this.pending.has(id)) return { status: "failed", reason: "pending" };
    this.pending.add(id);
    try {
      await this.options.onProposalDecision?.({ proposalId: id, commandId: proposal.command.id, decision: "accepted", actor, timestamp: new Date().toISOString() });
      const result = await this.apply(proposal);
      if (result.status !== "applied") return result;
      this.proposals.delete(id);
      this.publish();
      return result;
    } catch (error) { return { status: "failed", reason: error instanceof Error ? error.message : "decision-failed" }; }
    finally { this.pending.delete(id); }
  }
  async reject(id: string, actor: Actor): Promise<AgentResult> {
    const proposal = this.proposals.get(id);
    if (!proposal) return { status: "failed", reason: "proposal-unavailable" };
    if (actor.kind !== "user") return { status: "rejected", reason: "human-approval-required" };
    if (this.pending.has(id)) return { status: "failed", reason: "pending" };
    this.pending.add(id);
    try {
      await this.options.onProposalDecision?.({ proposalId: id, commandId: proposal.command.id, decision: "rejected", actor, timestamp: new Date().toISOString() });
      if (!this.active) return { status: "failed", reason: "unmounted" };
      this.proposals.delete(id);
      this.publish();
      return { status: "rejected", reason: "human-rejected", proposalId: id, version: this.version };
    } catch (error) { return { status: "failed", reason: error instanceof Error ? error.message : "decision-failed" }; }
    finally { this.pending.delete(id); }
  }
  destroy() {
    this.active = false;
    this.editor.off("transaction", this.transaction);
    this.proposals.clear();
    this.streams.clear();
    this.publish();
    this.listeners.clear();
  }
}
