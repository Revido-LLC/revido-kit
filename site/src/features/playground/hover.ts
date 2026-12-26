/**
 * Turns hover styles off while parts can be chosen. Under the pointer a row covers its badge with buttons, for example,
 * so the badge someone aims at would be out of reach. Only the hover state is switched: without `@media (hover: hover)`
 * the Kit would draw the page for a touch screen, where those buttons always show.
 */
export function stopHover(): () => void {
  const stopped: {rule: CSSStyleRule; text: string}[] = [];
  const walk = (rules: CSSRuleList) => {
    for (const rule of rules) {
      if (rule instanceof CSSStyleRule && HOVER.test(rule.selectorText)) {
        stopped.push({rule, text: rule.selectorText});
        rule.selectorText = rule.selectorText.replace(HOVER_ALL, '$1:not(*)');
      }
      if ('cssRules' in rule) walk(rule.cssRules as CSSRuleList);
    }
  };
  for (const sheet of document.styleSheets) {
    try {
      walk(sheet.cssRules);
    } catch {
      /* A stylesheet of another site, such as one from a browser extension, cannot be read. */
    }
  }
  return () => { for (const {rule, text} of stopped) rule.selectorText = text; };
}

/** The state itself or React Aria's mark for it, not a class name such as `hover\:bg-muted`, where it is escaped. */
const HOVER = /(^|[^\\])(?::hover(?![\w-])|\[data-hovered[^\]]*\])/;
const HOVER_ALL = new RegExp(HOVER, 'g');
