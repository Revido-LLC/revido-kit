import type { Candidate } from "../manifest/types";
import { jsonSafetyErrors } from "../manifest/validate-schema";
import { specFromCandidate, validateSpec } from "./validate-spec";
import type { ComposePageOptions, ComposeResult, ComposeStopReason, DecisionQuestion, PageSpec } from "./types";

/** Compose only offered candidate values, with bounded, injected decision-making and no IO. */
export async function composePage(options: ComposePageOptions): Promise<ComposeResult> {
  const { manifest, prompt, decide, signal, limits = {} } = options;
  let best: PageSpec = { kitVersion: manifest.kitVersion, schemaVersion: manifest.schemaVersion, root: "", elements: {} };
  const finish = (stopReason: ComposeStopReason): ComposeResult => ({ spec: best, stopReason });
  if (signal?.aborted) return finish("aborted");
  if (jsonSafetyErrors(options.candidates).length) return finish("invalid_candidate");
  const candidates = structuredClone(options.candidates).filter((candidate) => !candidate.unsupported);
  if (!candidates.length) return finish("no_candidates");
  const ids = new Set<string>();
  for (const candidate of candidates) {
    if (!candidate.id || ids.has(candidate.id) || candidate.id.startsWith("$")) return finish("invalid_candidate");
    ids.add(candidate.id);
  }
  const valid = candidates.filter((candidate) => {
    try { return validateSpec(manifest, specFromCandidate(manifest, candidate), { limits }).ok; } catch { return false; }
  });
  if (!valid.length) return finish("invalid_candidate");
  let calls = 0;
  const maxDecisions = limits.maxDecisions ?? 16;
  const ask = async (stage: DecisionQuestion["stage"], choices: DecisionQuestion["options"]): Promise<{ id: string } | { reason: ComposeStopReason }> => {
    if (signal?.aborted) return { reason: "aborted" };
    if (calls++ >= maxDecisions) return { reason: "limit" };
    const controller = new AbortController();
    return new Promise((resolve) => {
      let settled = false;
      const done = (result: { id: string } | { reason: ComposeStopReason }) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        signal?.removeEventListener("abort", aborted);
        if ("reason" in result) controller.abort(result.reason);
        resolve(result);
      };
      const aborted = () => done({ reason: "aborted" });
      const timer = setTimeout(() => done({ reason: "timeout" }), limits.timeoutMs ?? 10_000);
      signal?.addEventListener("abort", aborted, { once: true });
      // Decisions see detached snapshots; mutating a question cannot introduce new copy or ids.
      const question: DecisionQuestion = { stage, prompt, options: structuredClone(choices), spec: structuredClone(best), signal: controller.signal };
      Promise.resolve().then(() => decide(question)).then((answer) => {
        if (signal?.aborted) done({ reason: "aborted" });
        else done(typeof answer === "string" && choices.some((choice) => choice.id === answer) ? { id: answer } : { reason: "invalid_id" });
      }, () => done({ reason: "error" }));
    });
  };
  const root = await ask("root", valid.map((candidate) => ({ id: candidate.id, label: candidate.description, candidate })));
  if ("reason" in root) return finish(root.reason);
  const rootCandidate = valid.find((candidate) => candidate.id === root.id)!;
  best = specFromCandidate(manifest, rootCandidate);
  let addition = 0;
  const append = (candidate: Candidate): PageSpec | undefined => {
    const component = manifest.components.find((component) => component.name === best.elements[best.root]?.type);
    if (!component?.slots.includes("children") || Object.hasOwn(best.elements[best.root]!.props, "children") || best.elements[best.root]!.slots?.children) return undefined;
    const next = structuredClone(best);
    const candidateSpec = specFromCandidate(manifest, candidate);
    const remap = (id: string) => `addition-${addition}-${id}`;
    for (const [id, element] of Object.entries(candidateSpec.elements)) next.elements[remap(id)] = {
      ...element,
      ...(element.children ? { children: element.children.map(remap) } : {}),
      ...(element.slots ? { slots: Object.fromEntries(Object.entries(element.slots).map(([slot, ref]) => [slot, Array.isArray(ref) ? ref.map(remap) : remap(ref)])) } : {}),
    };
    next.elements[next.root]!.children = [...(next.elements[next.root]!.children ?? []), remap(candidateSpec.root)];
    return validateSpec(manifest, next, { limits }).ok ? next : undefined;
  };
  for (const stage of ["sections", "elements"] as const) {
    while (true) {
      const offered = valid.filter((candidate) => candidate.id !== rootCandidate.id).flatMap((candidate) => {
        const spec = append(candidate);
        return spec ? [{ candidate, spec }] : [];
      });
      if (!offered.length) break;
      const answer = await ask(stage, [{ id: "$finish", label: `Finish ${stage}` }, ...offered.map(({ candidate }) => ({ id: candidate.id, label: candidate.description, candidate }))]);
      if ("reason" in answer) return finish(answer.reason);
      if (answer.id === "$finish") break;
      best = offered.find(({ candidate }) => candidate.id === answer.id)!.spec;
      addition++;
    }
  }
  const propChoices = valid.filter((candidate) => candidate.element.type === best.elements[best.root]!.type).flatMap((candidate) => {
    const spec = structuredClone(best);
    spec.elements[spec.root]!.props = structuredClone(candidate.element.props);
    return validateSpec(manifest, spec, { limits }).ok ? [{ candidate, spec }] : [];
  });
  const props = await ask("props", [{ id: "$keep", label: "Keep candidate props" }, ...propChoices.map(({ candidate }) => ({ id: candidate.id, label: candidate.description, candidate }))]);
  if ("reason" in props) return finish(props.reason);
  if (props.id !== "$keep") best = propChoices.find(({ candidate }) => candidate.id === props.id)!.spec;
  const reverse = structuredClone(best);
  reverse.elements[reverse.root]!.children?.reverse();
  const layouts = [{ id: "$keep", label: "Keep candidate layout" }];
  if ((reverse.elements[reverse.root]!.children?.length ?? 0) > 1 && validateSpec(manifest, reverse, { limits }).ok) layouts.push({ id: "$reverse", label: "Reverse offered child order" });
  const layout = await ask("layout", layouts);
  if ("reason" in layout) return finish(layout.reason);
  if (layout.id === "$reverse") best = reverse;
  return finish("complete");
}
