/** JSON Schema draft 7, with Kit annotations for values JSON cannot express. */
export interface JSONSchema7 {
  $schema?: string;
  $ref?: string;
  definitions?: Record<string, JSONSchema7>;
  type?: "object" | "array" | "string" | "number" | "integer" | "boolean" | "null";
  properties?: Record<string, JSONSchema7>;
  patternProperties?: Record<string, JSONSchema7>;
  required?: string[];
  additionalProperties?: boolean | JSONSchema7;
  items?: JSONSchema7;
  enum?: unknown[];
  const?: unknown;
  anyOf?: JSONSchema7[];
  oneOf?: JSONSchema7[];
  allOf?: JSONSchema7[];
  minLength?: number;
  maxLength?: number;
  pattern?: string;
  minimum?: number;
  maximum?: number;
  minItems?: number;
  maxItems?: number;
  description?: string;
  default?: unknown;
  "x-kit"?: "node" | "event";
  "x-kit-aria"?: true;
  "x-kit-unsupported"?: string;
  "x-kit-codec"?: "richDoc" | "markdown";
}

export interface KitManifest {
  kitVersion: string;
  schemaVersion: 1;
  components: ManifestComponent[];
}

export interface ManifestComponent {
  name: string;
  slug: string;
  status: "beta" | "stable";
  category: string;
  import: string;
  description: string;
  whenToUse: string[];
  whenNotToUse: string[];
  props: JSONSchema7;
  /** Supported aria-* attributes are summarized instead of listed as props. */
  aria?: true;
  inherits?: { from: string; count: number; note: "standard attributes are accepted but not listed" };
  slots: string[];
  events: { name: string; payload?: JSONSchema7 }[];
  actions: ManifestAction[];
  state?: JSONSchema7;
  candidates: Candidate[];
  readiness: "documented" | "composable" | "agent-actionable";
  /** Why the examples cannot yet be composed without app code. */
  readinessReasons?: string[];
  unsupported: { prop: string; reason: string }[];
}

export interface Candidate {
  id: string;
  description: string;
  element: {
    type: string;
    props: Record<string, unknown>;
    children?: Candidate["element"][];
    /** Named content stays in the candidate tree until converted to flat ids. */
    slots?: Record<string, Candidate["element"] | Candidate["element"][]>;
    on?: Record<string, CandidateEvent>;
  };
  /** A documented example is retained, but must not be offered for composition. */
  unsupported?: string;
}

/** Portable event intent shared by candidate trees and flat page specs. */
export interface CandidateEvent {
  action: string;
  args: unknown;
  target: { record: { type: string; id: string }; field?: string } | { view: string; instance?: string };
  actor?: { kind: "agent" | "user"; id: string; name: string };
  baseVersion?: number;
}

export interface ManifestAction {
  name: string;
  kind: "data" | "view";
  risk: "low" | "medium" | "high" | "destructive";
  reversible: boolean;
  args: JSONSchema7;
  describe: string;
}

/** One component as `AgentBridge` and `validateCommand` read it. */
export type AgentManifestComponent = Pick<ManifestComponent, "name" | "actions">;

/** What `AgentBridge` and `validateCommand` read. A full `KitManifest` fits. */
export interface AgentManifest extends Pick<KitManifest, "kitVersion" | "schemaVersion"> {
  components: AgentManifestComponent[];
}

/** One component as `KitRenderer` and `validateSpec` read it. */
export interface RuntimeManifestComponent extends Pick<ManifestComponent, "name" | "import" | "props" | "aria" | "slots"> {
  inherits?: Pick<NonNullable<ManifestComponent["inherits"]>, "from">;
  events: Pick<ManifestComponent["events"][number], "name">[];
  actions: Pick<ManifestAction, "name" | "kind" | "args">[];
}

/** What `KitRenderer` and `validateSpec` read. A full `KitManifest` fits. */
export interface RuntimeManifest extends Pick<KitManifest, "kitVersion" | "schemaVersion"> {
  components: RuntimeManifestComponent[];
}
