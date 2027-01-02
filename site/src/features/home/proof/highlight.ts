export type TokenKind = 'plain' | 'word' | 'string' | 'tag' | 'name' | 'quiet';
export interface Token {kind: TokenKind; text: string}

const WORDS = /^(?:import|from|type|export|function|const|return)$/;
const PATTERN = /('[^']*'|"[^"]*")|(<\/?)([A-Za-z]\w*)?|([A-Za-z_$][\w$-]*)(?==(?!>|=))|([A-Za-z_$][\w$]*)|((?:=>|[{}()[\];,=>/:|.?&!])+)|(\s+|.)/g;

/** Colors for a line of TSX. Small on purpose: it reads the samples of this site, not every program. */
export function highlight(line: string): Token[] {
  const tokens: Token[] = [];
  for (const [text, string, open, tag, attribute, word, quiet] of line.matchAll(PATTERN)) {
    if (string) tokens.push({kind: 'string', text});
    else if (open) tokens.push({kind: 'quiet', text: open}, ...(tag ? [{kind: 'tag', text: tag} as const] : []));
    else if (attribute) tokens.push({kind: 'name', text});
    else if (word) tokens.push({kind: WORDS.test(word) ? 'word' : 'plain', text});
    else tokens.push({kind: quiet ? 'quiet' : 'plain', text});
  }
  return tokens;
}
