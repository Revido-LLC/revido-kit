// The Revido "R" mark, taken from revido.co (its header logo). It is decorative
// wherever a "Revido" label sits next to it; pass `title` when it stands alone.
//
// tone="brand" is the identity: a Revido-blue disc with a white R, the same in every
// theme and colour scheme, matching the favicon and app icons. The site chrome uses it.
// tone="theme" (default) lets the disc follow the text colour and the R the page
// background, for in-product demos that show off theming.
export const REVIDO_BLUE = '#3447cf';

export const MARK_PATH =
  'M848.11 885.53h11.68c132.99-1.25 240.4-109.34 240.4-242.72 0-128.36-99.6-233.55-225.83-242.14-5.6-.48-11.19-.68-16.89-.68l2.2.29-359.86-.19v40.92c1.16 15.73 4.92 30.69 10.81 44.49 21.23 49.03 69.97 83.38 126.81 83.38h229.4v-.19c39.86 1.16 71.8 33.68 71.8 73.83 0 35.71-25.38 65.53-59.06 72.38 12.95-1.89 25.39-5.37 37.13-10.22-17.91 7.43-37.45 11.7-57.97 12.05v.1s-135.11.97-135.3.97c-73.45 7.62-133.28 60.9-150.56 131.06l59.26 59.26 97.47 97.47 153.93 154.03c51.54 51.44 133.47 53.76 187.8 6.85l28.86-28.95-.1-.1z';

export function RevidoMark({size = 24, title, className, tone = 'theme'}: {size?: number; title?: string; className?: string; tone?: 'theme' | 'brand'}) {
  const brand = tone === 'brand';
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 1600 1600"
      fill="none"
      className={className}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      <circle cx="800" cy="800" r="800" fill={brand ? REVIDO_BLUE : 'currentColor'} />
      <path d={MARK_PATH} fill={brand ? '#ffffff' : 'var(--background)'} transform="translate(-48, 0)" />
    </svg>
  );
}
