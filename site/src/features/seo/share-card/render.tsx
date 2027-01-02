import {readFile} from 'node:fs/promises';
import {join} from 'node:path';
import {ImageResponse} from 'next/og';
import {MARK_PATH} from '../../brand/revido-mark';
import {SHARE_CARD_SIZE, type ShareCard} from './cards';
import {POSTERS} from './posters';

// Cards render once, at build time, from the site directory (where next build and the tests run).
const font = (file: string) => readFile(join(process.cwd(), 'src/features/seo/share-card/fonts', file));

const EDGE = 64;
const TITLE_WIDTH = SHARE_CARD_SIZE.width - 2 * EDGE;
// Bricolage's average advance at the title's tracking, rounded up so a wide name still fits.
const TITLE_ADVANCE = 0.54;
const LARGEST = 208;

/** How many lines a text takes at a size, by words that cannot break. */
function linesAt(title: string, size: number): number {
  const room = Math.floor(TITLE_WIDTH / (size * TITLE_ADVANCE));
  let lines = 1;
  let used = 0;
  for (const word of title.split(/\s+/)) {
    if (word.length > room) return Infinity;
    if (used && used + 1 + word.length > room) {lines += 1; used = word.length;}
    else used += (used ? 1 : 0) + word.length;
  }
  return lines;
}

/** As large as the card allows, because most people see a card at a third of its size: one line for a name, two for a phrase. */
export function titleSize(title: string, lines?: readonly string[]): number {
  for (let size = LARGEST; size > 40; size -= 2) {
    const fits = lines ? lines.every(line => linesAt(line, size) === 1) : linesAt(title, size) <= 2;
    if (fits && (lines?.length ?? linesAt(title, size)) * size <= 270) return size;
  }
  return 40;
}

export async function renderShareCard(card: ShareCard): Promise<ImageResponse> {
  const [inter500, inter640, bricolage] = await Promise.all([font('inter-500.ttf'), font('inter-640.ttf'), font('bricolage-760.ttf')]);
  const {ground, ink, shade} = POSTERS[card.poster];
  const size = titleSize(card.title, card.lines);
  return new ImageResponse(
    <div style={{display: 'flex', position: 'relative', width: '100%', height: '100%', overflow: 'hidden', background: ground, color: ink, fontFamily: 'Inter'}}>
      {/* The mark's R, far larger than the card: color and shape instead of an empty corner. */}
      <svg style={{position: 'absolute', top: -230, left: 620}} width="860" height="860" viewBox="0 0 1600 1600" fill="none"><path d={MARK_PATH} fill={shade} /></svg>
      <div style={{display: 'flex', flexDirection: 'column', justifyContent: 'space-between', width: '100%', padding: `52px ${EDGE}px 56px`}}>
        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 34, fontWeight: 600, letterSpacing: '-0.02em'}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 16}}>
            <svg width="56" height="56" viewBox="0 0 1600 1600" fill="none"><circle cx="800" cy="800" r="800" fill={ink} /><path d={MARK_PATH} fill={ground} transform="translate(-48, 0)" /></svg>
            Revido Kit
          </div>
          <span style={{fontWeight: 500}}>kit.revido.co</span>
        </div>
        <div style={{display: 'flex', flexDirection: 'column'}}>
          <div style={{display: 'flex', flexDirection: 'column', fontFamily: 'Bricolage', fontWeight: 700, fontSize: size, lineHeight: 0.98, letterSpacing: '-0.035em'}}>
            {(card.lines ?? [card.title]).map(line => <span key={line}>{line}</span>)}
          </div>
          <div style={{display: 'flex', paddingTop: 30, fontSize: 42, fontWeight: 600, letterSpacing: '-0.02em'}}>{card.kicker}</div>
          <div style={{display: 'flex', paddingTop: 12, maxWidth: 980, fontSize: 28, fontWeight: 500, lineHeight: 1.35, letterSpacing: '-0.01em'}}>{card.description}</div>
        </div>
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
