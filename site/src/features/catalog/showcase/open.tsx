'use client';
import {Calendar, DatePicker, DateRangePicker, Popover, RangeCalendar, parseDate} from '@revido/kit';
import type {Showcase} from './index';

/** Fields with the layer they open, for the stage of their own page. */
export const showcase: Showcase = {
  'date-picker': () => <div className="flex flex-col gap-1.5">
    <DatePicker label="First day" defaultValue={parseDate('2026-12-30')} />
    <Popover inline aria-label="First day"><div className="flex justify-center"><Calendar aria-label="First day" defaultValue={parseDate('2026-12-30')} /></div></Popover>
  </div>,
  'date-range-picker': () => <div className="flex flex-col gap-1.5">
    <DateRangePicker label="Trip" defaultValue={{start: parseDate('2026-12-26'), end: parseDate('2026-12-30')}} displayFormat="day-month" />
    <Popover inline aria-label="Trip"><div className="flex justify-center"><RangeCalendar aria-label="Trip" defaultValue={{start: parseDate('2026-12-26'), end: parseDate('2026-12-30')}} /></div></Popover>
  </div>,
};
