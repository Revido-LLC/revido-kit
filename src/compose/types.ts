import type { Candidate, CandidateEvent, KitManifest } from "../manifest/types";

/** A read-only lookup; bindings never assign data or evaluate expressions. */
export type SpecBinding = { $data: string } | { $state: string };

/** Declarative event delivery. The consuming app authorizes and persists commands. */
export type SpecAction = CandidateEvent;

/** One registered component in a flat page graph. Slots reference element ids. */
export interface SpecElement {
  type: string;
  props: Record<string, unknown>;
  children?: string[];
  slots?: Record<string, string | string[]>;
  on?: Record<string, SpecAction>;
}

/** Versioned, JSON-safe page description; no executable component code. */
export interface PageSpec {
  kitVersion: string;
  schemaVersion: 1;
  root: string;
  elements: Record<string, SpecElement>;
}

/** Bounded graph/JSON work, including a timeout for each injected decision. */
export interface SpecLimits {
  maxElements?: number;
  maxDepth?: number;
  maxBytes?: number;
  maxDecisions?: number;
  timeoutMs?: number;
}

export interface SpecValidationError {
  path: string;
  code: string;
  message: string;
  expected?: string;
  /** Exact owning element, so dotted ids cannot masquerade as another node's error path. */
  elementId?: string;
}
export type SpecValidation = { ok: true } | { ok: false; errors: SpecValidationError[] };
export type ComposeStopReason = "complete" | "invalid_id" | "timeout" | "error" | "aborted" | "limit" | "no_candidates" | "invalid_candidate";

/** Only ids from the offered choices can affect the current page. */
export interface DecisionQuestion {
  stage: "root" | "sections" | "elements" | "props" | "layout";
  prompt: string;
  options: { id: string; label: string; candidate?: Candidate }[];
  spec: PageSpec;
  signal: AbortSignal;
}
export type Decide = (question: DecisionQuestion) => string | Promise<string>;
export interface ComposePageOptions {
  manifest: KitManifest;
  candidates: Candidate[];
  prompt: string;
  decide: Decide;
  limits?: SpecLimits;
  signal?: AbortSignal;
}
/** A valid page (possibly empty) and the explicit reason decision-making stopped. */
export interface ComposeResult { spec: PageSpec; stopReason: ComposeStopReason }
