/**
 * Which US states and territories each three-digit ZIP prefix belongs to, from the USPS's
 * sectional center facilities. `validateAddress` uses it to catch an address whose ZIP code and
 * state disagree ("10001, California"), which a carrier refuses or delivers late.
 *
 * Each entry is `[first prefix, last prefix, states]`. A prefix missing here (unassigned, or a
 * range the USPS may use later) is not checked. A few single ZIP codes cross a state line; they
 * are in `CROSS_STATE_ZIPS` and accept each state they serve.
 */
const RANGES: ReadonlyArray<readonly [number, number, readonly string[]]> = [
  [5, 5, ["NY"]],
  [6, 7, ["PR"]],
  [8, 8, ["VI"]],
  [9, 9, ["PR"]],
  [10, 27, ["MA"]],
  [28, 29, ["RI"]],
  [30, 38, ["NH"]],
  [39, 49, ["ME"]],
  [50, 54, ["VT"]],
  [55, 55, ["MA"]],
  [56, 59, ["VT"]],
  [60, 69, ["CT"]],
  [70, 89, ["NJ"]],
  [90, 99, ["AE"]],
  [100, 149, ["NY"]],
  [150, 196, ["PA"]],
  [197, 199, ["DE"]],
  [200, 200, ["DC"]],
  [201, 201, ["VA"]],
  [202, 205, ["DC"]],
  [206, 219, ["MD"]],
  [220, 246, ["VA"]],
  [247, 268, ["WV"]],
  [270, 289, ["NC"]],
  [290, 299, ["SC"]],
  [300, 319, ["GA"]],
  [320, 339, ["FL"]],
  [340, 340, ["AA"]],
  [341, 349, ["FL"]],
  [350, 369, ["AL"]],
  [370, 385, ["TN"]],
  [386, 397, ["MS"]],
  [398, 399, ["GA"]],
  [400, 427, ["KY"]],
  [430, 459, ["OH"]],
  [460, 479, ["IN"]],
  [480, 499, ["MI"]],
  [500, 528, ["IA"]],
  [530, 549, ["WI"]],
  [550, 567, ["MN"]],
  [569, 569, ["DC"]],
  [570, 577, ["SD"]],
  [580, 588, ["ND"]],
  [590, 599, ["MT"]],
  [600, 629, ["IL"]],
  [630, 658, ["MO"]],
  [660, 679, ["KS"]],
  [680, 693, ["NE"]],
  [700, 714, ["LA"]],
  [716, 729, ["AR"]],
  [730, 732, ["OK"]],
  [733, 733, ["TX"]],
  [734, 749, ["OK"]],
  [750, 799, ["TX"]],
  [800, 816, ["CO"]],
  [820, 831, ["WY"]],
  [832, 838, ["ID"]],
  [840, 847, ["UT"]],
  [850, 865, ["AZ"]],
  [870, 884, ["NM"]],
  [885, 885, ["TX"]],
  [889, 898, ["NV"]],
  [900, 961, ["CA"]],
  [962, 966, ["AP"]],
  [967, 968, ["HI"]],
  [969, 969, ["GU", "MP", "PW", "FM", "MH"]],
  [970, 979, ["OR"]],
  [980, 994, ["WA"]],
  [995, 999, ["AK"]],
];

/** Single ZIP codes that serve places in more than one state, with the other states they serve. */
const CROSS_STATE_ZIPS: Readonly<Record<string, readonly string[]>> = {
  "42223": ["TN"],
  "59221": ["ND"],
  "63673": ["IL"],
  "71749": ["LA"],
  "73949": ["TX"],
  "81137": ["NM"],
  "84536": ["AZ"],
  "86044": ["UT"],
  "86514": ["NM", "UT"],
  "86515": ["NM"],
  "88063": ["TX"],
  "89439": ["CA"],
  "96799": ["AS"],
  "97635": ["CA"],
};

/**
 * The states a US ZIP code can belong to, as the keys of the state list (`NY`, `CA` …), or
 * `undefined` when the prefix is not one this table checks. Takes the first five digits.
 */
export function usZipStates(zip: string): readonly string[] | undefined {
  const five = /^(\d{5})/.exec(zip.trim())?.[1];
  if (!five) return undefined;
  const prefix = Number(five.slice(0, 3));
  const range = RANGES.find(([first, last]) => prefix >= first && prefix <= last);
  if (!range) return undefined;
  const extra = CROSS_STATE_ZIPS[five] ?? [];
  return [...range[2], ...extra];
}
