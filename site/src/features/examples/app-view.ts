import {isLook, type Look} from './looks';
import type {ScreenStatus} from './apps/shared';

/** What the example page tells the app in its frame. The address of the full-screen view holds the same. */
export interface AppView {look: Look; status: ScreenStatus}
export const STATUSES = ['ready', 'loading', 'empty', 'error'] as const satisfies readonly ScreenStatus[];
const isStatus = (value: unknown): value is ScreenStatus => STATUSES.some(status => status === value);

export const readView = (search: string): AppView => {
  const query = new URLSearchParams(search);
  const [look, status] = [query.get('look'), query.get('state')];
  return {look: isLook(look) ? look : 'own', status: isStatus(status) ? status : 'ready'};
};

/** The address of the app alone. What is as usual stays out of it. */
export function appPath(slug: string, {look, status}: AppView = {look: 'own', status: 'ready'}): string {
  const query = new URLSearchParams({...(look === 'own' ? {} : {look}), ...(status === 'ready' ? {} : {state: status})}).toString();
  return `/examples/${slug}/app${query && `?${query}`}`;
}

export type ToApp = {example: 'view'; view: AppView};
/** `drawn`: the app is on the page and reacts. It says so again after every view it gets. */
export type FromApp = {example: 'loaded'} | {example: 'drawn'} | {example: 'status'; status: ScreenStatus};
