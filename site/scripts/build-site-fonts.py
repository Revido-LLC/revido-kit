"""Cuts the Kit's Inter down to the characters the site's own pages use (public/fonts/inter-latin-4.1*.woff2).

The whole Inter is 350 kB, and as much again for italics. A page of this site needs a fifth of that. The @font-face rules
in src/styles/fonts.css send the other characters Inter has to the whole file, and nothing else: Arabic and emoji are not
in Inter at all, so a page with a word of them has no reason to load it. Keep the unicode-range there equal to the one
this script prints.

Run from site/: python3 scripts/build-site-fonts.py  (needs fontTools and brotli)
"""
import os

from fontTools import subset
from fontTools.ttLib import TTFont

RANGES = [
    (0x20, 0x7E),      # Basic Latin
    (0xA0, 0xFF),      # Latin-1 Supplement
    (0x131, 0x131), (0x152, 0x153), (0x160, 0x161), (0x178, 0x178), (0x17D, 0x17E),
    (0x200B, 0x200B),  # The empty character that gives an icon beside text its baseline
    (0x2010, 0x2027), (0x2030, 0x203A),  # Dashes, quotes, bullet, ellipsis
    (0x20AC, 0x20AC), (0x2122, 0x2122),  # Euro, trademark
    (0x2190, 0x2193), (0x21B5, 0x21B5), (0x21E7, 0x21E7),  # Arrows and keys
    (0x2212, 0x2212), (0x2248, 0x2248), (0x2264, 0x2265),  # Minus and comparisons
    (0x2303, 0x2303), (0x2318, 0x2318), (0x2325, 0x2325),  # Mac keys
    (0x2713, 0x2713), (0x2715, 0x2715),
]
# What the Kit switches on (cv11, ss01, tabular figures) and what good text needs.
FEATURES = ['kern', 'liga', 'calt', 'ccmp', 'locl', 'mark', 'mkmk', 'tnum', 'pnum', 'cv11', 'ss01', 'case', 'zero', 'frac', 'numr', 'dnom']

for source, name in (('InterVariable', 'inter-latin-4.1'), ('InterVariable-Italic', 'inter-latin-4.1-italic')):
    font = TTFont(f'../fonts/{source}.woff2')
    options = subset.Options()
    options.layout_features = FEATURES
    subsetter = subset.Subsetter(options)
    subsetter.populate(unicodes=[code for start, end in RANGES for code in range(start, end + 1)])
    subsetter.subset(font)
    font.flavor = 'woff2'
    target = f'public/fonts/{name}.woff2'
    font.save(target)
    print(target, os.path.getsize(target), 'bytes')


def css(ranges):
    return ','.join(f'U+{start:X}' if start == end else f'U+{start:X}-{end:X}' for start, end in ranges)


small = {code for start, end in RANGES for code in range(start, end + 1)}
# The heart is an emoji wherever people write it.
whole = sorted(set(TTFont('../fonts/InterVariable.woff2').getBestCmap()) - small - {0, 0x2764})
rest = []
for code in whole:
    # A short gap is cheaper than another range.
    if rest and code - rest[-1][1] <= 16 and not small & set(range(rest[-1][1], code)):
        rest[-1] = (rest[-1][0], code)
    else:
        rest.append((code, code))
print('in the small file:', css(RANGES))
print('in the whole file:', css(rest))
