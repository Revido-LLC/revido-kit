import { describe, expect, it, vi } from "vitest";
import { manifest } from "../manifest";
import type { Candidate } from "../manifest/types";
import { composePage } from "./compose-page";
import { validateSpec } from "./validate-spec";
import type { DecisionQuestion } from "./types";

const candidates = (): Candidate[] => [
  { id: "root", description: "Known layout", element: { type: "Card", props: {}, children: [{ type: "Badge", props: { children: "Approved headline" } }] } },
  { id: "metric", description: "Approved metric", element: { type: "StatCard", props: { label: "Ready", value: "4" } } },
];
const finish = (question: DecisionQuestion) => question.stage === "root" ? "root" : question.options.some((option) => option.id === "$finish") ? "$finish" : "$keep";

describe("composePage", () => {
  it("uses offered ids in root→sections→elements→props→layout order and never invents copy", async () => {
    const stages: string[] = [];
    const result = await composePage({ manifest, candidates: candidates(), prompt: "Invent a million dollar total", decide: (question) => { stages.push(question.stage); return finish(question); } });
    expect(result.stopReason).toBe("complete");
    expect(validateSpec(manifest, result.spec)).toEqual({ ok: true });
    expect(stages).toEqual(["root", "sections", "elements", "props", "layout"]);
    expect(JSON.stringify(result.spec)).toContain("Approved headline");
    expect(JSON.stringify(result.spec)).not.toContain("million");
  });
  it("only appends offered elements and preserves their bound records", async () => {
    const offered = candidates(); offered[1]!.element.props.value = { $data: "records.ready" };
    let added = false;
    const result = await composePage({ manifest, candidates: offered, prompt: "Dashboard", decide: (question) => {
      if (question.stage === "sections" && !added) { added = true; return "metric"; }
      return finish(question);
    } });
    expect(result.stopReason).toBe("complete");
    expect(Object.values(result.spec.elements).find((element) => element.type === "StatCard")!.props.value).toEqual({ $data: "records.ready" });
    expect(validateSpec(manifest, result.spec)).toEqual({ ok: true });
  });
  it("stops an invalid id with the last valid spec rather than accepting invented components", async () => {
    let calls = 0;
    const result = await composePage({ manifest, candidates: candidates(), prompt: "Dashboard", decide: () => ++calls === 1 ? "root" : "evil-import" });
    expect(result.stopReason).toBe("invalid_id");
    expect(validateSpec(manifest, result.spec)).toEqual({ ok: true });
    expect(Object.values(result.spec.elements).map((element) => element.type)).toEqual(["Card", "Badge"]);
  });
  it("rejects invalid root answers and empty candidate sets with a valid empty partial spec", async () => {
    const invalid = await composePage({ manifest, candidates: candidates(), prompt: "x", decide: () => "other" });
    expect(invalid).toMatchObject({ stopReason: "invalid_id", spec: { root: "", elements: {} } });
    expect(validateSpec(manifest, invalid.spec)).toEqual({ ok: true });
    const decide = vi.fn(finish);
    expect((await composePage({ manifest, candidates: [], prompt: "x", decide })).stopReason).toBe("no_candidates");
    expect(decide).not.toHaveBeenCalled();
  });
  it("bounds a nonresolving decider, aborts its signal and returns the valid partial", async () => {
    vi.useFakeTimers();
    let calls = 0; let timedSignal: AbortSignal | undefined;
    const pending = composePage({ manifest, candidates: candidates(), prompt: "x", limits: { timeoutMs: 20 }, decide: (question) => { calls++; if (calls === 1) return "root"; timedSignal = question.signal; return new Promise<string>(() => {}); } });
    await vi.advanceTimersByTimeAsync(21);
    const result = await pending;
    expect(result.stopReason).toBe("timeout"); expect(timedSignal?.aborted).toBe(true);
    expect(validateSpec(manifest, result.spec)).toEqual({ ok: true });
    vi.useRealTimers();
  });
  it("handles thrown/rejected decisions and abort both before and during a call", async () => {
    const failed = await composePage({ manifest, candidates: candidates(), prompt: "x", decide: () => { throw new Error("provider failed"); } });
    expect(failed.stopReason).toBe("error"); expect(validateSpec(manifest, failed.spec)).toEqual({ ok: true });
    const controller = new AbortController(); controller.abort();
    const decide = vi.fn(finish);
    expect((await composePage({ manifest, candidates: candidates(), prompt: "x", signal: controller.signal, decide })).stopReason).toBe("aborted");
    expect(decide).not.toHaveBeenCalled();
    const active = new AbortController();
    const result = await composePage({ manifest, candidates: candidates(), prompt: "x", signal: active.signal, decide: () => { active.abort(); return new Promise<string>(() => {}); } });
    expect(result.stopReason).toBe("aborted");
  });
  it("stops when decision/element limits are reached and does not offer unsupported candidates", async () => {
    const limited = await composePage({ manifest, candidates: candidates(), prompt: "x", limits: { maxDecisions: 1 }, decide: finish });
    expect(limited.stopReason).toBe("limit"); expect(validateSpec(manifest, limited.spec)).toEqual({ ok: true });
    const invalid = await composePage({ manifest, candidates: [{ ...candidates()[0]!, unsupported: "needs application code" }], prompt: "x", decide: finish });
    expect(invalid.stopReason).toBe("no_candidates");
    const broken = await composePage({ manifest, candidates: [{ ...candidates()[0]!, element: { type: "script", props: {} } }], prompt: "x", decide: finish });
    expect(broken.stopReason).toBe("invalid_candidate");
  });
  it("protects the candidate list and best spec from a decider mutating the question", async () => {
    const offered = candidates(); const before = JSON.stringify(offered);
    const result = await composePage({ manifest, candidates: offered, prompt: "x", decide: (question) => {
      for (const option of question.options) if (option.candidate) option.candidate.element.props.children = "Injected text";
      question.spec.elements = {};
      return finish(question);
    } });
    expect(JSON.stringify(offered)).toBe(before);
    expect(JSON.stringify(result.spec)).not.toContain("Injected");
    expect(validateSpec(manifest, result.spec)).toEqual({ ok: true });
  });
});
