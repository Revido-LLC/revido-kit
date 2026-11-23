"use client";

import { parseDate } from "@internationalized/date";
import { useState } from "react";
import { I18nProvider } from "react-aria-components";
import { DateRangePicker, SegmentedControl } from "@revido-llc/kit";

const PERIOD = { start: parseDate("2026-10-01"), end: parseDate("2026-10-31") };
const RANGE_FORMATS = [
  {value: "numeric", label: "Numeric"},
  {value: "month-day", label: "Month first"},
  {value: "day-month", label: "Day first"},
] as const;

export default function RangeFormats() {
  const [format, setFormat] = useState<(typeof RANGE_FORMATS)[number]["value"]>("numeric");
  return <I18nProvider locale="en-US">
    <div className="flex max-w-full flex-col items-start gap-3">
      <DateRangePicker label="Reporting period" defaultValue={PERIOD} displayFormat={format} />
      <SegmentedControl aria-label="Date display format" value={format} onChange={setFormat} options={RANGE_FORMATS} />
    </div>
  </I18nProvider>;
}
