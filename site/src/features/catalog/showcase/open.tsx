'use client';
import {Calendar, DatePicker, DateRangePicker, RangeCalendar, parseDate} from '@revido/kit';
import {Layer} from './parts';
import type {Showcase} from './index';

/** Fields with the layer they open, for the stage of their own page. */
export const showcase: Showcase = {
  'date-picker': () => <div className="flex flex-col gap-1.5">
    <DatePicker label="First day" defaultValue={parseDate('2026-12-30')} />
    <Layer><div className="flex justify-center p-2"><Calendar aria-label="First day" defaultValue={parseDate('2026-12-30')} /></div></Layer>
  </div>,
  'date-range-picker': () => <div className="flex flex-col gap-1.5">
    <DateRangePicker label="Trip" defaultValue={{start: parseDate('2026-12-26'), end: parseDate('2026-12-30')}} displayFormat="day-month" />
    <Layer><div className="flex justify-center p-2"><RangeCalendar aria-label="Trip" defaultValue={{start: parseDate('2026-12-26'), end: parseDate('2026-12-30')}} /></div></Layer>
  </div>,
};
