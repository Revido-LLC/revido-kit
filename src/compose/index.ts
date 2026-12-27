/** Optional composition surface: own page contract, no model SDK or application IO. */
export type { PageSpec, SpecElement, SpecAction, SpecBinding, SpecLimits, SpecValidation, SpecValidationError, ComposePageOptions, ComposeResult, ComposeStopReason, DecisionQuestion, Decide } from "./types";
export { validateSpec, specFromCandidate, isSpecBinding } from "./validate-spec";
export { fromJsonRenderSpec, toJsonRenderSpec, fromA2UI } from "./adapters";
export { composePage } from "./compose-page";
export { runtimeManifest } from "../generated/manifest.runtime";
export { KitRenderer, type KitRendererProps } from "./renderer";
export { componentMap, type ComponentMap } from "./component-map";
