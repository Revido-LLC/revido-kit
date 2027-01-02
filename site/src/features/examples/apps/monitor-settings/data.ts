import {defineStatuses} from '@revido/kit';

export const NOW = new Date('2026-12-30T10:45:00Z');
export const monitorStatuses = defineStatuses({up: {label: 'Operational', tone: 'success'}, slow: {label: 'Degraded', tone: 'warning'}, down: {label: 'Down', tone: 'danger'}, paused: {label: 'Paused', tone: 'neutral'}});
export type Health = 'up' | 'slow' | 'down';
export type Channel = 'email' | 'chat' | 'phone';
export interface Monitor {id: string; name: string; url: string; seconds: number; enabled: boolean; health: Health; response: number; alerts: Channel[]; /** One letter per day: u(p), s(low), d(own) or a dot for no checks. */ days: string}
export const MONITORS: Monitor[] = [
  {id: 'api', name: 'Public API', url: 'https://api.trailhead.example/health', seconds: 60, enabled: true, health: 'up', response: 84, alerts: ['email', 'phone'], days: 'uuuuuuuuuuuuuuuuuuuusuuuuuuuuu'},
  {id: 'web', name: 'Web storefront', url: 'https://trailhead.example', seconds: 120, enabled: true, health: 'slow', response: 1_240, alerts: ['email', 'chat'], days: 'uuuuuuuuduuuuuuuuuuuuuuuuuuuss'},
  {id: 'search', name: 'Search', url: 'https://search.trailhead.example/ping', seconds: 60, enabled: true, health: 'up', response: 46, alerts: ['email'], days: 'uuuuuuuuuuuuuuuuuuuuuuuuuuuuuu'},
  {id: 'mail', name: 'Email delivery', url: 'https://mail.trailhead.example/status', seconds: 300, enabled: true, health: 'up', response: 212, alerts: ['email', 'chat'], days: 'uuuuuuuuuuuuusduuuuuuuuuuuuuuu'},
  {id: 'staging', name: 'Staging deployment', url: 'https://staging.trailhead.example', seconds: 300, enabled: false, health: 'up', response: 0, alerts: [], days: 'uuuuuuuuuuuuuuuuuuuuuuuu......'},
];
export const INCIDENTS = [
  {id: '3', createdAt: '2026-12-30T10:12:00Z', action: 'Web storefront became slow'},
  {id: '2', createdAt: '2026-12-29T16:40:00Z', action: 'Web storefront is fast again'},
  {id: '1', createdAt: '2026-12-29T15:55:00Z', action: 'Web storefront became slow'},
];
export const RESPONSE = [['05', 310], ['06', 325], ['07', 342], ['08', 480], ['09', 760], ['10', 1_240]] as const;
