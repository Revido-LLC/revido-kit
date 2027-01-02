export type TokenKind = 'comment' | 'string' | 'keyword' | 'tag' | 'plain';
export interface Token {kind: TokenKind; text: string}

const PATTERN = new RegExp([
  /(?<comment>\/\/[^\n]*|\/\*[\s\S]*?\*\/)/,
  /(?<string>'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`)/,
  /(?<keyword>\b(?:import|from|export|default|const|let|function|return|type|interface|async|await|if|else|for|of|in|new|as|satisfies|null|undefined|true|false|throw|try|catch|typeof|extends|void)\b)/,
  /(?<tag>(?:<\/|(?<!\w)<)[A-Za-z][\w.]*)/,
].map(part => part.source).join('|'), 'g');

/** Enough color to read TSX by. It never changes the text: all tokens together are the input. */
export function highlight(code: string): Token[] {
  const tokens: Token[] = [];
  const plain = (text: string) => {if (text) tokens.push({kind: 'plain', text});};
  let end = 0;
  for (const match of code.matchAll(PATTERN)) {
    // An apostrophe in the text of an element is no start of a string.
    if (match.groups!.string?.startsWith("'") && /\w/.test(code[match.index - 1] ?? '')) continue;
    plain(code.slice(end, match.index));
    const [kind] = Object.entries(match.groups!).find(([, text]) => text !== undefined)!;
    tokens.push({kind: kind as TokenKind, text: match[0]});
    end = match.index + match[0].length;
  }
  plain(code.slice(end));
  return tokens;
}
