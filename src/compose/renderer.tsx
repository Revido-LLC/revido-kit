"use client";

import { Component, Suspense, createContext, useContext, createElement, type ReactNode } from "react";
import { useKitMessages } from "../providers/kit-messages";
import { runtimeManifest } from "../generated/manifest.runtime";
import { blockedPropReason } from "../manifest/prop-policy";
import type { RuntimeManifest } from "../manifest/types";
import type { AgentCommand } from "../agent/types";
import { Card } from "../components/card/card";
import { componentMap, type ComponentMap } from "./component-map";
import { resolveBindings } from "./bindings";
import { validateSpec } from "./validate-spec";
import type { PageSpec, SpecElement, SpecValidationError } from "./types";

export interface KitRendererProps {
  spec: unknown;
  /** The components a spec may use. To add your own, pass `extendManifest(runtimeManifest, [...])`. */
  manifest?: RuntimeManifest;
  data?: unknown;
  state?: unknown;
  onAction?: (command: AgentCommand) => unknown;
  actions?: Record<string, (command: AgentCommand) => unknown>;
  components?: ComponentMap;
  /** Replace the full loading/error status, including developer diagnostics, with localized app copy. */
  renderPlaceholder?: (type: string, diagnostics: readonly string[]) => ReactNode;
}

const prototypeKeys = new Set(["__proto__", "prototype", "constructor"]);
const isRecord = (value: unknown): value is Record<string, unknown> => value !== null && typeof value === "object" && !Array.isArray(value);
let commandSequence = 0;
const unboundEvent = () => undefined;

function ownValue(value: unknown, key: string): unknown {
  if (value === null || typeof value !== "object" || prototypeKeys.has(key)) return undefined;
  const descriptor = Object.getOwnPropertyDescriptor(value, key);
  return descriptor && Object.hasOwn(descriptor, "value") ? descriptor.value : undefined;
}

function stripProps(value: unknown): unknown {
  if (!isRecord(value)) return value;
  const result: Record<string, unknown> = {};
  for (const name of Object.keys(value)) {
    if (blockedPropReason(name) && !prototypeKeys.has(name)) continue;
    const descriptor = Object.getOwnPropertyDescriptor(value, name);
    if (descriptor) Object.defineProperty(result, name, descriptor);
  }
  // Preserve non-JSON prototypes for the binding guard to reject.
  Object.setPrototypeOf(result, Object.getPrototypeOf(value));
  return result;
}

const PlaceholderContext = createContext<KitRendererProps["renderPlaceholder"]>(undefined);

function Placeholder({ type, messages }: { type: string; messages: string[] }) {
  const t = useKitMessages();
  const custom = useContext(PlaceholderContext);
  if (custom) return custom(type, messages);
  return <Card padding="sm" role="status" data-slot="kit-renderer-placeholder" className="gap-1 text-body text-foreground-secondary">
    <p className="m-0 font-medium">{t("Can't render {type}", { type })}</p>
    {messages.map((message, index) => <p key={index} className="m-0 text-xs">{message}</p>)}
  </Card>;
}

class RenderBoundary extends Component<{ type: string; resetKey: string; children: ReactNode }, { error?: string }> {
  state: { error?: string } = {};
  static getDerivedStateFromError(error: unknown) { return { error: error instanceof Error ? error.message : "The component could not render this spec." }; }
  componentDidUpdate(previous: Readonly<{ type: string; resetKey: string; children: ReactNode }>) {
    if (this.state.error && previous.resetKey !== this.props.resetKey) this.setState({ error: undefined });
  }
  render() { return this.state.error ? <Placeholder type={this.props.type} messages={[this.state.error]} /> : this.props.children; }
}

type PreparedPage = { ok: true; spec: PageSpec; nodeErrors: Map<string, SpecValidationError[]>; errors: SpecValidationError[] } | { ok: false; type: string; messages: string[] };

function preparePage(spec: unknown, manifest: RuntimeManifest, sources: { data?: unknown; state?: unknown }): PreparedPage {
  const fail = (type: string, message: string): PreparedPage => ({ ok: false, type, messages: [message] });
  try {
    const root = ownValue(spec, "root");
    const rawElements = ownValue(spec, "elements");
    const rootType = ownValue(ownValue(rawElements, typeof root === "string" ? root : ""), "type");
    const label = typeof rootType === "string" ? rootType : typeof root === "string" && root ? root : "page";
    if (!isRecord(spec) || !isRecord(rawElements) || typeof root !== "string") {
      const validation = validateSpec(manifest, spec);
      return fail(label, validation.ok ? "The page root has not arrived." : validation.errors[0]?.message ?? "Supply a root and an element map.");
    }
    if (![Object.prototype, null].includes(Object.getPrototypeOf(spec)) || ![Object.prototype, null].includes(Object.getPrototypeOf(rawElements))) return fail(label, "Use plain JSON objects for the spec and element map.");
    for (const key of Object.keys(spec)) {
      if (!["kitVersion", "schemaVersion", "root", "elements"].includes(key)) return fail(label, `Unknown spec field ${key}; use root and elements for the component graph.`);
    }
    const ids = Object.keys(rawElements);
    if (ids.length > 500) return fail(label, "Page has more than 500 elements; reduce the spec size.");
    const elements: Record<string, SpecElement> = {};
    const unresolvedElements: Record<string, SpecElement> = {};
    const nodeErrors = new Map<string, SpecValidationError[]>();
    let size = 0;
    for (const id of ids) {
      if (prototypeKeys.has(id)) {
        nodeErrors.set(id, [{ path: `elements.${id}`, code: "shape", message: "Prototype element ids are forbidden." }]);
        continue;
      }
      const raw = ownValue(rawElements, id);
      const type = ownValue(raw, "type");
      const at = `elements.${id}`;
      if (!isRecord(raw) || ![Object.prototype, null].includes(Object.getPrototypeOf(raw)) || typeof type !== "string") {
        nodeErrors.set(id, [{ path: at, code: "shape", message: "Each element must be a plain JSON object with a literal registered type name." }]);
        elements[id] = { type: typeof type === "string" ? type : "element", props: {} };
        unresolvedElements[id] = elements[id];
        continue;
      }
      const shallow: Record<string, unknown> = {};
      for (const key of Object.keys(raw)) {
        const descriptor = Object.getOwnPropertyDescriptor(raw, key);
        if (descriptor) Object.defineProperty(shallow, key, { ...descriptor, configurable: true });
      }
      const rawProps = ownValue(raw, "props");
      if (rawProps !== undefined) Object.defineProperty(shallow, "props", { value: stripProps(rawProps), enumerable: true, configurable: true, writable: true });
      const resolution = resolveBindings(shallow, sources, at);
      if (!resolution.ok) {
        nodeErrors.set(id, resolution.errors);
        elements[id] = { type: typeof type === "string" ? type : "element", props: {} };
        unresolvedElements[id] = elements[id];
        continue;
      }
      unresolvedElements[id] = shallow as unknown as SpecElement;
      const node = resolution.value as SpecElement;
      if (isRecord(node.props)) node.props = stripProps(node.props) as Record<string, unknown>;
      elements[id] = node;
      for (const event of Object.keys(node.on ?? {})) {
        if (!/^on[A-Z]/.test(event)) nodeErrors.set(id, [...(nodeErrors.get(id) ?? []), { path: `${at}.on.${event}`, code: "blocked_event", message: `Event ${event} cannot install a React prop. Use a declared on* event name.` }]);
      }
      size += JSON.stringify(node).length;
      if (size > 1_000_000) return fail(label, "Page exceeds 1000000 bytes; remove elements or bound data.");
    }
    const resolved: PageSpec = { kitVersion: ownValue(spec, "kitVersion") as string, schemaVersion: ownValue(spec, "schemaVersion") as 1, root, elements };
    const staticValidation = validateSpec(manifest, { ...resolved, elements: unresolvedElements });
    const validation = validateSpec(manifest, resolved, { resolved: true });
    const combined = [...(staticValidation.ok ? [] : staticValidation.errors), ...(validation.ok ? [] : validation.errors)];
    const errors = [...new Map(combined.map((error) => [JSON.stringify([error.elementId, error.path, error.code, error.message]), error])).values()];
    const globalErrors = errors.filter((error) => error.elementId === undefined && error.path !== "root");
    if (globalErrors.length) return { ok: false, type: label, messages: globalErrors.map((error) => error.message) };
    // A missing child is handled where it is referenced, preserving its parent's siblings.
    for (const error of errors) {
      // For whoever makes the page. A page that is saved, or still arriving, shows the part as it is.
      if (error.code === "incomplete") continue;
      if (error.code === "orphan" || error.code === "missing_element" || error.path === "root") continue;
      const id = error.elementId;
      if (id !== undefined) nodeErrors.set(id, [...(nodeErrors.get(id) ?? []), error]);
    }
    return { ok: true, spec: resolved, nodeErrors, errors };
  } catch (error) {
    return fail("page", error instanceof Error ? error.message : "The spec could not be read safely. Use plain JSON.");
  }
}

/**
 * Render a versioned page using registered Kit/application components and JSON data.
 * Invalid branches remain visible while their valid siblings render progressively.
 * Events emit command envelopes to app handlers; the app owns trust and persistence.
 */
export function KitRenderer({ renderPlaceholder, ...props }: KitRendererProps) {
  return <PlaceholderContext.Provider value={renderPlaceholder}><Renderer {...props} /></PlaceholderContext.Provider>;
}

function Renderer({ spec, manifest = runtimeManifest, data, state, onAction, actions, components = componentMap }: KitRendererProps) {
  const prepared = preparePage(spec, manifest, { data, state });
  if (!prepared.ok) return <Placeholder type={prepared.type} messages={prepared.messages} />;
  const { spec: { root, elements }, errors, nodeErrors } = prepared;
  const fail = (type: string, message: string) => <Placeholder type={type} messages={[message]} />;
  const registered = new Map(manifest.components.map((entry) => [entry.name, entry]));
  let rendered = 0;
  const renderNode = (id: string, ancestors: Set<string>, depth: number): ReactNode => {
    const node = ownValue(elements, id) as SpecElement | undefined;
    const type = typeof node?.type === "string" ? node.type : id;
    if (!node) return fail(type, errors.find((error) => error.code === "missing_element" && (error.expected === id || error.path === "root"))?.message ?? `Element ${id} has not arrived; add it to elements.`);
    if (ancestors.has(id)) return fail(type, `Cycle at ${id}; remove the reference to an ancestor.`);
    if (depth > 32 || ++rendered > 500) return fail(type, "Page exceeds the render depth/size limit.");
    const issues = nodeErrors.get(id);
    if (issues?.length) return <Placeholder type={type} messages={issues.map((error) => error.message)} />;
    if (prototypeKeys.has(type) || !registered.has(type)) return fail(type, `Unknown component ${type}; choose a registered manifest component.`);
    const RegisteredComponent = ownValue(components, type);
    if (!RegisteredComponent || typeof RegisteredComponent === "string") return fail(type, registered.get(type)?.import.endsWith("/editor") ? `Component ${type} needs optional editor registration. Import editorComponentMap from /compose/editor and merge it with the explicit component map.` : `Component ${type} has no explicit renderer registration.`);
    let props = stripProps(node.props) as Record<string, unknown>;
    const nextAncestors = new Set(ancestors).add(id);
    if (node.children) props.children = node.children.map((child, index) => <Suspense key={`${child}:${index}`} fallback={fail(child, "The component is loading.")}>{renderNode(child, nextAncestors, depth + 1)}</Suspense>);
    for (const [slot, references] of Object.entries(node.slots ?? {})) {
      if (blockedPropReason(slot) || prototypeKeys.has(slot)) continue;
      props[slot] = typeof references === "string" ? renderNode(references, nextAncestors, depth + 1) : references.map((child, index) => <Suspense key={`${child}:${index}`} fallback={fail(child, "The component is loading.")}>{renderNode(child, nextAncestors, depth + 1)}</Suspense>);
    }
    // Slots are assembled after validation; reapply the guard before installing app events.
    props = stripProps(props) as Record<string, unknown>;
    // A literal candidate can omit app bindings, even when its React API needs a callback.
    for (const event of registered.get(type)!.events) if (/^on[A-Z]/.test(event.name)) props[event.name] = unboundEvent;
    for (const [event, action] of Object.entries(node.on ?? {})) {
      props[event] = () => {
        const handler = onAction ?? (actions && ownValue(actions, action.action));
        if (typeof handler !== "function") return;
        const commandId = `kit-renderer-${Date.now()}-${++commandSequence}`;
        const command: AgentCommand = { id: commandId, idempotencyKey: commandId, target: action.target, action: action.action, args: action.args,
          actor: action.actor ?? { kind: "user", id: "kit-renderer", name: "Kit renderer" }, kitVersion: manifest.kitVersion, schemaVersion: manifest.schemaVersion,
          ...(action.baseVersion !== undefined ? { baseVersion: action.baseVersion } : {}),
        };
        return handler(command);
      };
    }
    return <RenderBoundary type={type} resetKey={JSON.stringify(node)}><Suspense fallback={fail(type, "The component is loading.")}>{createElement(RegisteredComponent as ComponentMap[string], props)}</Suspense></RenderBoundary>;
  };
  return renderNode(root, new Set(), 1);
}
