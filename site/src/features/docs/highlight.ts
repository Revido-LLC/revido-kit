/** The few languages the docs show. Small on purpose: short, known samples need no parser. */
export type Language = 'tsx' | 'css' | 'bash' | 'html' | 'json' | 'md' | 'yaml' | 'text';
export type TokenKind = 'comment' | 'string' | 'keyword' | 'tag' | 'name' | 'call' | 'number';
export interface Token {text: string; kind?: TokenKind}

type Rules = readonly (readonly [TokenKind, RegExp])[];

const STRING = /"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`/;
const RULES: Record<Language, Rules> = {
  tsx: [
    ['comment', /\/\*[\s\S]*?\*\/|\/\/[^\n]*/],
    ['string', STRING],
    // `useState<string>` is a type, not an element: an element never follows a letter.
    ['tag', /<\/[A-Za-z][\w.]*>?|(?<![\w)])<[A-Za-z][\w.]*|(?<=["'}\w]\s?)\/>/],
    ['keyword', /\b(?:import|from|export|default|function|return|const|let|if|else|new|type|async|await|satisfies|as|typeof|true|false|null|undefined)\b(?!\s*[:=](?!=))/],
    ['call', /\b[A-Za-z_$][\w$]*(?=\()/],
    ['name', /\b[A-Za-z_$][\w$-]*(?==["{])|\b[A-Za-z_$][\w$]*(?=\??:\s)/],
    ['number', /\b\d[\d.]*\b/],
  ],
  css: [
    ['comment', /\/\*[\s\S]*?\*\//],
    ['keyword', /@[\w-]+/],
    ['string', STRING],
    ['name', /[\w-]+(?=:\s)/],
  ],
  bash: [
    ['comment', /#[^\n]*/],
    ['call', /(?<=^|\n)[\w-]+/],
    ['name', /(?<=\s)--?[\w-]+/],
    ['string', /(?<=\s)@[\w-]+\/[\w.@-]+/],
  ],
  html: [
    ['string', STRING],
    ['tag', /<\/?[a-z][\w-]*|\/?>/],
    ['name', /[\w-]+(?==")/],
  ],
  json: [
    ['name', /"(?:[^"\\]|\\.)*"(?=\s*:)/],
    ['string', STRING],
    ['keyword', /\b(?:true|false|null)\b/],
    ['number', /\b\d[\d.]*\b/],
  ],
  md: [['string', /https?:[^\s)\]]*[^\s)\].,]/]],
  yaml: [['comment', /#[^\n]*/], ['name', /[\w-]+(?=:)/]],
  text: [],
};

/** Splits a sample into lines of colored parts. Joined together they are exactly the sample again. */
export function highlight(code: string, language: Language): Token[][] {
  const lines: Token[][] = [[]];
  const push = (text: string, kind?: TokenKind) => text.split('\n').forEach((part, index) => {
    if (index) lines.push([]);
    if (part) lines.at(-1)!.push(kind ? {text: part, kind} : {text: part});
  });
  const rules = RULES[language];
  if (!rules.length) {
    push(code);
    return lines;
  }
  const all = new RegExp(rules.map(([, rule]) => `(${rule.source})`).join('|'), 'g');
  let last = 0;
  for (const match of code.matchAll(all)) {
    push(code.slice(last, match.index));
    push(match[0], rules[match.slice(1).findIndex(group => group !== undefined)]![0]);
    last = match.index + match[0].length;
  }
  push(code.slice(last));
  return lines;
}
