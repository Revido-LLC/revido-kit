import {readFile} from 'node:fs/promises';
import {join} from 'node:path';
import {ImageResponse} from 'next/og';
import {MARK_PATH} from '../../brand/revido-mark';
import {SHARE_CARD_SIZE, type CodeLine, type ShareCard} from './cards';

// The same palette, fonts and right-hand grid panel as the brand card in src/app (scripts/generate-brand-assets.mjs),
// so a shared component page reads as the same site as a shared home page.
const INK = '#121212';
const PAPER = '#f2f3fa';
const BLUE = '#3447cf';
const MUTED = '#42424b';
const CODE_TONE: Record<CodeLine[number]['tone'], string> = {keyword: '#9fb0ff', name: '#ffffff', string: '#f4c58f', plain: '#b9bdd0'};

// Cards render once, at build time, from the site directory (where next build and the tests run).
const font = (file: string) => readFile(join(process.cwd(), 'src/features/seo/share-card/fonts', file));

// Width of the text column, and Bricolage's average advance at the card's tracking (measured: about 0.48em, rounded up).
const TITLE_WIDTH = 720;
const TITLE_ADVANCE = 0.5;

/**
 * Title size steps down with length so phrases stay within two lines, and never so large that the longest word
 * (component names like ConversationOutlineButton cannot wrap) runs under the panel.
 */
export function titleSize(title: string): number {
  const length = title.length;
  const step = length <= 12 ? 112 : length <= 18 ? 96 : length <= 26 ? 80 : 64;
  const longestWord = Math.max(...title.split(/\s+/).map(word => word.length));
  return Math.min(step, Math.floor(TITLE_WIDTH / (longestWord * TITLE_ADVANCE)));
}

/** Code text shrinks for long lines so a component name like ConversationOutlineButton fits the panel unbroken. */
export function codeSize(code: readonly CodeLine[]): number {
  const longest = Math.max(...code.map(line => line.reduce((length, token) => length + token.text.length, 0)));
  return longest <= 20 ? 19 : longest <= 24 ? 17 : 15;
}

export async function renderShareCard(card: ShareCard): Promise<ImageResponse> {
  const [inter500, inter640, bricolage] = await Promise.all([font('inter-500.ttf'), font('inter-640.ttf'), font('bricolage-760.ttf')]);
  const size = titleSize(card.title);
  return new ImageResponse(
    <div style={{display: 'flex', width: '100%', height: '100%', background: PAPER, color: INK, fontFamily: 'Inter'}}>
      <div style={{display: 'flex', flexDirection: 'column', justifyContent: 'space-between', flex: 1, padding: '58px 40px 58px 68px'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 16, fontSize: 34, fontWeight: 600, letterSpacing: '-0.02em'}}>
          <svg width="52" height="52" viewBox="0 0 1600 1600" fill="none">
            <circle cx="800" cy="800" r="800" fill={BLUE} />
            <path d={MARK_PATH} fill={PAPER} transform="translate(-48, 0)" />
          </svg>
          <span style={{display: 'flex'}}>Revido<span style={{color: '#55555e', fontWeight: 500, marginLeft: 10}}>Kit</span></span>
        </div>
        <div style={{display: 'flex', flexDirection: 'column', gap: 18}}>
          <div style={{display: 'flex', fontSize: 24, fontWeight: 600, color: BLUE, textTransform: 'uppercase', letterSpacing: '0.08em'}}>{card.eyebrow}</div>
          <div style={{display: 'flex', flexDirection: 'column', fontFamily: 'Bricolage', fontWeight: 700, fontSize: size, lineHeight: 0.92, letterSpacing: '-0.05em'}}>
            <span>{card.title}</span>
            {card.kicker && <span style={{color: BLUE, fontSize: Math.max(34, Math.round(size * 0.52)), letterSpacing: '-0.03em', marginTop: 10}}>{card.kicker}</span>}
          </div>
        </div>
        <div style={{display: 'flex', fontSize: 27, lineHeight: 1.35, color: MUTED, letterSpacing: '-0.01em', maxWidth: 720}}>{card.description}</div>
      </div>
      <div style={{display: 'flex', flexDirection: 'column', justifyContent: 'space-between', width: 300, margin: '58px 58px 58px 0', padding: 20, borderRadius: 18, border: '1px solid #aab6e0', backgroundColor: '#a8b8e2', backgroundImage: 'linear-gradient(#6579ac33 1px, transparent 1px), linear-gradient(90deg, #6579ac33 1px, transparent 1px)', backgroundSize: '25px 25px'}}>
        <div style={{display: 'flex', flexDirection: 'column', gap: 6, padding: '16px 18px', borderRadius: 10, background: INK, fontSize: codeSize(card.code), fontWeight: 500, lineHeight: 1.3}}>
          {card.code.map((line, row) => <div key={row} style={{display: 'flex', flexWrap: 'wrap'}}>
            {line.map((token, index) => <span key={index} style={{color: CODE_TONE[token.tone], whiteSpace: 'pre', wordBreak: 'break-all'}}>{token.text}</span>)}
          </div>)}
        </div>
        <div style={{display: 'flex', padding: '12px 14px', borderRadius: 8, background: PAPER, fontSize: 18, fontWeight: 600}}>kit.revido.co</div>
      </div>
    </div>,
    {
      ...SHARE_CARD_SIZE,
      fonts: [
        {name: 'Inter', data: inter500, weight: 500, style: 'normal'},
        {name: 'Inter', data: inter640, weight: 600, style: 'normal'},
        {name: 'Bricolage', data: bricolage, weight: 700, style: 'normal'},
      ],
    },
  );
}
