import type { Rule } from "eslint";

export interface NoKitRestyleOptions {
  /** Import sources whose named imports are Kit components. A trailing `*` is a prefix match. */
  importSources?: string[];
  /** Check only these imported component names. */
  only?: string[];
  /** Skip these imported component names. */
  except?: string[];
}

declare const noKitRestyle: Rule.RuleModule;
export default noKitRestyle;
