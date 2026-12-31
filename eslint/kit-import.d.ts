import type { Rule, SourceCode } from "eslint";

/** The imported Kit name of a JSX opening element, also when it was renamed, or null. */
export declare function kitComponent(sourceCode: SourceCode, node: Rule.Node, sources: readonly string[]): string | null;
