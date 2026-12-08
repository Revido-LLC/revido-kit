import {shareCards} from '../../../features/seo/share-card/cards';
import {renderShareCard} from '../../../features/seo/share-card/render';

// Rendered once per card at build time. The segment carries the .png extension so the static export writes
// /og/<id>.png and the host serves it as an image.
export const dynamic = 'force-static';
export const dynamicParams = false;

export function generateStaticParams() {
  return shareCards().map(card => ({card: `${card.id}.png`}));
}

export async function GET(_request: Request, {params}: {params: Promise<{card: string}>}) {
  const {card: file} = await params;
  const card = shareCards().find(item => `${item.id}.png` === file);
  if (!card) return new Response('Not found', {status: 404});
  return renderShareCard(card);
}
