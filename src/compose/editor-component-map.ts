import { lazy } from "react";
import type { ComponentMap } from "./component-map";

/**
 * Optional editor registrations. Import from /compose/editor only when the app
 * installs editor peers, then merge with componentMap or its explicit registry.
 * Fixed entry points defer loading until an editor spec node actually renders.
 */
export const editorComponentMap: ComponentMap = Object.freeze({
  Editor: lazy(() => import("../editor/editor").then((module) => ({ default: module.Editor }))),
  EditorComposer: lazy(() => import("../editor/composer").then((module) => ({ default: module.EditorComposer }))),
  EditorProvider: lazy(() => import("../editor/reference-provider").then((module) => ({ default: module.EditorProvider }))),
  EditorReadOnly: lazy(() => import("../editor/read-only").then((module) => ({ default: module.EditorReadOnly }))),
});
