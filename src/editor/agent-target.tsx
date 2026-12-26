"use client";

import { useKitMessages } from "../providers/kit-messages";
import { useEffect, useLayoutEffect, useMemo, useState, useSyncExternalStore } from "react";
import type { Editor } from "@tiptap/core";
import { useAgentTarget } from "../agent/bridge";
import type { AgentCommand } from "../agent/types";
import { Button } from "../components/button/button";
import { EditorAgentController, type EditorAgentOptions } from "./agent-controller";
import { editorActions } from "./editor.actions";

export interface EditorAgentConfig extends EditorAgentOptions {
  instanceId: string;
  target: Extract<AgentCommand["target"], { record: unknown }>;
  /** The app provides the real person who can accept or reject an agent edit. */
  reviewer: AgentCommand["actor"];
}

function MountedTarget({ controller, config }: { controller: EditorAgentController; config: EditorAgentConfig }) {
  const t = useKitMessages();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<string | null>(null);
  const snapshot = useSyncExternalStore(controller.subscribe, controller.snapshot, controller.snapshot);
  useLayoutEffect(() => controller.updateOptions(config), [controller, config]);
  useAgentTarget("Editor", config.instanceId, {
    target: config.target, version: controller.getVersion,
    actions: Object.fromEntries(Object.keys(editorActions.actions).map((name) => [name, (args, context) => controller.run(args, context)])),
  });
  const human = config.reviewer.kind === "user";
  const decide = async (id: string, accepted: boolean) => {
    setPending(id);
    const result = await (accepted ? controller.accept(id, config.reviewer) : controller.reject(id, config.reviewer));
    setError(result.status === "failed" ? result.reason ?? t("Could not apply this suggestion") : null);
    setPending(null);
  };
  return <div data-slot="editor-agent" className="flex flex-col gap-2">
    {snapshot.writing ? <p role="status" className="m-0 text-xs text-foreground-tertiary">{t("Rev is writing…")}</p> : null}
    {snapshot.proposals.map((proposal) => <div key={proposal.id} className="flex flex-col gap-1 rounded-control border border-border bg-background-raised p-2">
      <div className="flex flex-wrap items-center justify-end gap-2 text-xs text-foreground-secondary">
        <span className="flex-1">{t("{actor} suggests an edit", { actor: proposal.actor.name })}</span>
        <Button size="xs" variant="ghost" aria-label={t("Reject suggestion")} disabled={!human || pending === proposal.id} onPress={() => { void decide(proposal.id, false); }}>{t("Reject")}</Button>
        <Button size="xs" variant="secondary" aria-label={t("Accept suggestion")} disabled={!human || pending === proposal.id} loading={pending === proposal.id} onPress={() => { void decide(proposal.id, true); }}>{t("Accept")}</Button>
      </div>
      {proposal.note ? <p className="m-0 text-xs text-foreground-tertiary">{proposal.note === "The original anchor is missing or ambiguous. This suggestion is appended at the end for review." ? t("The original anchor is missing or ambiguous. This suggestion is appended at the end for review.") : proposal.note}</p> : null}
    </div>)}
    {error ? <p role="alert" className="m-0 text-xs text-destructive">{error}</p> : null}
  </div>;
}

/** Optional mounted adapter: import from /editor so /agent never loads TipTap peers. */
export function EditorAgentTarget({ editor, ...config }: EditorAgentConfig & { editor: Editor }) {
  // Construction is pure; effect setup/cleanup owns the editor subscription.
  const controller = useMemo(() => new EditorAgentController(editor, {}, false), [editor]);
  useEffect(() => {
    controller.mount();
    return () => controller.destroy();
  }, [controller]);
  return <MountedTarget controller={controller} config={config} />;
}
