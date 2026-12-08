"""Builds the static TTF fonts the share cards render with (src/features/seo/share-card/fonts).

next/og draws text with Satori, which reads TTF/OTF but not WOFF2 or variable fonts. So this pins the site's variable
Inter and Bricolage Grotesque to the weights the cards use, keeps the Unicode ranges card text can contain, and writes
coverage.json: the code points every font covers. A test fails when card text uses a character outside it, because a
missing glyph makes the renderer fetch fonts over the network mid-build.

Run from site/: python3 scripts/build-share-card-fonts.py  (needs fontTools and brotli)
"""
import json
import os

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

OUT = 'src/features/seo/share-card/fonts'
RANGES = [
    (0x20, 0x7E),      # Basic Latin
    (0xA0, 0x17F),     # Latin-1 Supplement and Latin Extended-A
    (0x2000, 0x206F),  # General Punctuation (dashes, quotes, ellipsis, middle dot)
    (0x20A0, 0x20CF),  # Currency symbols
    (0x2190, 0x21FF),  # Arrows
    (0x2200, 0x22FF),  # Mathematical operators (minus, midline ellipsis)
    (0x2300, 0x23FF),  # Miscellaneous technical (command key)
]
UNICODES = [code for start, end in RANGES for code in range(start, end + 1)]


def build(source, name, axes):
    font = TTFont(source)
    font.flavor = None
    pinned = {axis.axisTag: axis.defaultValue for axis in font['fvar'].axes}
    pinned.update(axes)
    font = instancer.instantiateVariableFont(font, pinned, updateFontNames=False)
    options = subset.Options()
    options.layout_features = ['kern', 'liga', 'calt', 'cv11', 'ss01']
    options.name_IDs = ['*']
    options.notdef_outline = True
    subsetter = subset.Subsetter(options)
    subsetter.populate(unicodes=UNICODES)
    subsetter.subset(font)
    font.save(os.path.join(OUT, f'{name}.ttf'))
    return set(font.getBestCmap().keys())


coverage = {
    'inter-500': build('public/fonts/InterVariable.woff2', 'inter-500', {'wght': 500, 'opsz': 28}),
    'inter-640': build('public/fonts/InterVariable.woff2', 'inter-640', {'wght': 640, 'opsz': 28}),
    'bricolage-760': build('src/features/home/fonts/bricolage-grotesque-latin.woff2', 'bricolage-760', {'wght': 760, 'opsz': 96}),
}
with open(os.path.join(OUT, 'coverage.json'), 'w') as file:
    json.dump({name: sorted(codes) for name, codes in coverage.items()}, file, separators=(',', ':'))
    file.write('\n')
for name, codes in coverage.items():
    print(name, len(codes), os.path.getsize(os.path.join(OUT, f'{name}.ttf')), 'bytes')
