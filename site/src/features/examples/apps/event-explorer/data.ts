export const KINDS = [
  {id: 'view', label: 'Page viewed', tone: 'category-1'}, {id: 'trial', label: 'Trial started', tone: 'category-2'}, {id: 'checkout', label: 'Checkout completed', tone: 'category-3'},
  {id: 'report', label: 'Report exported', tone: 'category-4'}, {id: 'invite', label: 'Teammate invited', tone: 'category-5'},
] as const;
export type Kind = typeof KINDS[number]['id'];
export interface AnalyticsEvent {id: string; kind: Kind; name: string; path: string; browser: string; country: string; time: string; visitor: string; properties: Record<string, string>}
const names = Object.fromEntries(KINDS.map(({id, label}) => [id, label])) as Record<Kind, string>;
const event = (id: number, kind: Kind, path: string, browser: string, country: string, time: string, properties: Record<string, string> = {}): AnalyticsEvent =>
  ({id: `ev-${id}`, kind, name: names[kind], path, browser, country, time, visitor: `vis_${(id * 7919).toString(36)}`, properties});

export const EVENTS: AnalyticsEvent[] = [
  event(118, 'checkout', '/checkout/success', 'Firefox', 'Netherlands', '10:42', {plan: 'team', seats: '8', amount: '€192.00'}),
  event(117, 'trial', '/signup', 'Chrome', 'Spain', '10:38', {plan: 'team', source: 'newsletter'}),
  event(116, 'view', '/pricing', 'Safari', 'Japan', '10:36', {referrer: 'search'}),
  event(115, 'report', '/reports', 'Chrome', 'Brazil', '10:34', {format: 'csv', rows: '1,204'}),
  event(114, 'view', '/docs/install', 'Firefox', 'Norway', '10:31', {referrer: 'direct'}),
  event(113, 'invite', '/settings/team', 'Edge', 'Portugal', '10:29', {role: 'editor'}),
  event(112, 'view', '/pricing', 'Chrome', 'Kenya', '10:27', {referrer: 'newsletter'}),
  event(111, 'view', '/', 'Safari', 'Canada', '10:24', {referrer: 'search'}),
  event(110, 'report', '/reports', 'Firefox', 'Netherlands', '10:20', {format: 'pdf', rows: '48'}),
  event(109, 'view', '/docs/install', 'Chrome', 'India', '10:18', {referrer: 'search'}),
  event(108, 'checkout', '/checkout/success', 'Safari', 'Ireland', '10:12', {plan: 'solo', seats: '1', amount: '€19.00'}),
  event(107, 'view', '/pricing', 'Edge', 'Poland', '10:09', {referrer: 'direct'}),
  event(106, 'invite', '/settings/team', 'Chrome', 'Spain', '10:03', {role: 'viewer'}),
  event(105, 'view', '/', 'Firefox', 'Chile', '10:01', {referrer: 'search'}),
];
/** What arrives while the live switch is on, in turn. */
export const NEXT: readonly [Kind, string, string, string][] = [['view', '/pricing', 'Chrome', 'France'], ['report', '/reports', 'Safari', 'Ghana'], ['view', '/docs/install', 'Edge', 'Finland'], ['invite', '/settings/team', 'Firefox', 'Mexico']];
export const newEvent = (count: number) => {
  const [kind, path, browser, country] = NEXT[count % NEXT.length]!;
  return event(119 + count, kind, path, browser, country, `10:${String(43 + count % 16).padStart(2, '0')}`);
};
export const RANGES = {
  hours: [['03', 120], ['04', 96], ['05', 144], ['06', 260], ['07', 418], ['08', 690], ['09', 842], ['10', 731]],
  week: [['Thu', 9_420], ['Fri', 8_870], ['Sat', 4_310], ['Sun', 4_120], ['Mon', 10_240], ['Tue', 11_380], ['Wed', 10_960]],
} as const;
