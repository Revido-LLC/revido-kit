/** What a piece of sample code is, for its color. `plain` has no color of its own. */
export type TokenKind = 'plain' | 'comment' | 'string' | 'keyword' | 'number' | 'tag' | 'attribute' | 'punctuation';
export interface Token {kind: TokenKind; text: string}

type Context = {in: 'js'; braces: boolean} | {in: 'tag'; closing: boolean} | {in: 'text'};

const COMMENT = /\/\/[^\n]*|\/\*[\s\S]*?\*\//y;
const STRING = /"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\[\s\S]|[^`\\])*`/y;
const TAG = /<\/?(?:[A-Za-z][\w.-]*)?/y;
const WORD = /[A-Za-z_$][\w$]*/y;
const ATTRIBUTE = /[A-Za-z_][\w:-]*/y;
const NUMBER = /\d[\w.]*/y;
const SPACE = /\s+/y;
const KEYWORDS = new Set(['import', 'from', 'export', 'default', 'const', 'let', 'function', 'return', 'type', 'interface', 'if', 'else', 'new', 'async', 'await', 'typeof', 'true', 'false', 'null', 'undefined', 'as', 'satisfies', 'void', 'throw', 'try', 'catch', 'for', 'of', 'in']);

/**
 * Splits TypeScript and JSX into colored pieces. It knows where it is (code, an element's attributes or the text inside an
 * element), so an apostrophe in a sentence does not start a string. Small on purpose: the samples are short, and the same
 * function colors them while the reader changes the controls. The pieces always join back to the exact source.
 */
export function highlight(source: string): Token[] {
  const tokens: Token[] = [];
  const stack: Context[] = [{in: 'js', braces: false}];
  let at = 0;
  const push = (kind: TokenKind, text: string) => {
    const last = tokens.at(-1);
    if (last?.kind === kind) last.text += text;
    else tokens.push({kind, text});
    at += text.length;
  };
  const read = (pattern: RegExp) => {
    pattern.lastIndex = at;
    return pattern.exec(source)?.[0];
  };
  while (at < source.length) {
    const context = stack.at(-1)!;
    const char = source[at]!;
    const space = read(SPACE);
    if (space) { push('plain', space); continue; }
    if (context.in === 'text') {
      if (char === '{') { stack.push({in: 'js', braces: true}); push('punctuation', char); continue; }
      if (char !== '<') { push('plain', /[^<{]+/y.exec(source.slice(at))![0]); continue; }
    }
    const comment = context.in === 'text' ? undefined : read(COMMENT);
    if (comment) { push('comment', comment); continue; }
    if (context.in === 'tag') {
      const string = read(STRING);
      if (string) { push('string', string); continue; }
      const attribute = read(ATTRIBUTE);
      if (attribute) { push('attribute', attribute); continue; }
      if (char === '{') { stack.push({in: 'js', braces: true}); push('punctuation', char); continue; }
      if (source.startsWith('/>', at)) { stack.pop(); push('punctuation', '/>'); continue; }
      if (char === '>') {
        stack.pop();
        if (!context.closing) stack.push({in: 'text'});
        else if (stack.at(-1)?.in === 'text') stack.pop();
      }
      push('punctuation', char);
      continue;
    }
    // A `<` straight after a name is a type argument (`useState<string>`), and one before a space is a comparison.
    const tag = char === '<' && (context.in === 'text' || !/[\w$.]/.test(source[at - 1] ?? '')) ? read(TAG) : undefined;
    if (tag && (tag.length > 1 || source[at + 1] === '>')) {
      const closing = tag.startsWith('</');
      stack.push({in: 'tag', closing});
      const name = tag.slice(closing ? 2 : 1);
      push('punctuation', closing ? '</' : '<');
      if (name) push('tag', name);
      continue;
    }
    const string = read(STRING);
    if (string) { push('string', string); continue; }
    const word = read(WORD);
    if (word) { push(KEYWORDS.has(word) ? 'keyword' : 'plain', word); continue; }
    const number = read(NUMBER);
    if (number) { push('number', number); continue; }
    if (char === '{') stack.push({in: 'js', braces: true});
    if (char === '}' && context.in === 'js' && context.braces) stack.pop();
    push('punctuation', char);
  }
  return tokens;
}

const LONG_LINE = 84;

/** Puts each attribute of an element on a line of its own when the element's line is too long to read without scrolling. */
export function wrapLongElements(source: string): string {
  // A complete file is shown, and copied, exactly as it is kept.
  if (/^import /m.test(source)) return source;
  return source.split('\n').map(line => {
    const open = line.length > LONG_LINE ? /^(\s*)<([A-Z][\w.]*) /.exec(line) : null;
    if (!open) return line;
    const [start, indent, name] = open as unknown as [string, string, string];
    const attributes: string[] = [];
    let depth = 0;
    let quote = '';
    let current = '';
    for (let index = start.length; index < line.length; index++) {
      const char = line[index]!;
      if (quote) {
        if (char === quote && line[index - 1] !== '\\') quote = '';
      } else if (/["'`]/.test(char)) quote = char;
      else if (/[{([]/.test(char)) depth++;
      else if (/[})\]]/.test(char)) depth--;
      else if (depth === 0 && (char === '>' || line.startsWith('/>', index))) {
        if (current.trim()) attributes.push(current.trim());
        if (attributes.length < 2) return line;
        const end = char === '>' ? '>' : '/>';
        const rest = line.slice(index + end.length);
        const closing = `</${name}>`;
        const body = rest.endsWith(closing) ? `\n${indent}  ${rest.slice(0, -closing.length).trim()}\n${indent}${closing}` : rest;
        return [`${indent}<${name}`, ...attributes.map(attribute => `${indent}  ${attribute}`), `${indent}${end}${body}`].join('\n');
      } else if (depth === 0 && char === ' ') {
        if (current.trim()) attributes.push(current.trim());
        current = '';
        continue;
      }
      current += char;
    }
    return line;
  }).join('\n');
}
