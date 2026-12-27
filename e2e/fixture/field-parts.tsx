import { Time } from "@internationalized/date";
import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import { Calendar, Checkbox, ComboBox, CurrencyField, DatePicker, DateRangePicker, Input, KitProvider, NumberField, PhoneField, SearchField, Select, TextField, Textarea, TimeField, parseDate, type KitMessages } from "../../src";
import "./style.css";

/** `?theme=dark` and `?locale=`; `sq-AL` is a language Chromium has no data for. */
const query = new URLSearchParams(location.search);
const locale = query.get("locale") ?? "en-US";
if (query.get("theme") === "dark") document.documentElement.classList.add("dark");
const albanian: KitMessages = {
  "January, February, March, April, May, June, July, August, September, October, November, December": "janar, shkurt, mars, prill, maj, qershor, korrik, gusht, shtator, tetor, nëntor, dhjetor",
  "Mon, Tue, Wed, Thu, Fri, Sat, Sun": "Hën, Mar, Mër, Enj, Pre, Sht, Die",
  "{month}/{day}/{year}": "{day}.{month}.{year}",
  Previous: "Mbrapa", Next: "Para", Calendar: "Kalendari", Hour: "Ora", Minute: "Minuta", "AM/PM": "PD/MD",
};
const separators = locale === "sq-AL" ? { decimal: ",", group: " " } : undefined;
const SURFACES = ["bg-background", "bg-background-canvas", "bg-card", "bg-popover", "bg-muted", "bg-secondary"];
const items = [{ id: "one", label: "One" }];

function Reported() {
  const [value, setValue] = useState<number | null>(null);
  return <div><CurrencyField label="Price" decimals={2} separators={separators} value={value} onChange={setValue} size="lg" /><output data-testid="price">{String(value)}</output></div>;
}

function FieldParts() {
  return (
    <main className="flex flex-col gap-6 bg-background p-4">
      <Reported />
      <form className="flex flex-col gap-4" onSubmit={(event) => { event.preventDefault(); document.title = `sent ${String(new FormData(event.currentTarget).get("total"))}`; }}>
        <CurrencyField label="Total" name="total" endAdornment="Lekë" defaultValue={12500} separators={separators} />
        <button type="submit">Send</button>
      </form>
      <NumberField label="Plain" separators={separators} />
      {(["sm", "md", "lg"] as const).map((size) => (
        <section key={size} data-size={size} className="flex flex-col gap-4">
          <NumberField aria-label={`Seats ${size}`} size={size} showStepper defaultValue={15} minValue={1} step={5} />
          <PhoneField aria-label={`Phone ${size}`} size={size} defaultValue="+998901234567" />
          <TimeField aria-label={`Time ${size}`} size={size} defaultValue={new Time(9, 5)} shouldForceLeadingZeros />
          <DatePicker aria-label={`Date ${size}`} size={size} defaultValue={parseDate("2026-10-10")} />
          <DateRangePicker aria-label={`Range ${size}`} size={size} />
          <TextField aria-label={`Text ${size}`} size={size} placeholder="Text" />
          <SearchField aria-label={`Search ${size}`} size={size} placeholder="Search" />
        </section>
      ))}
      <Calendar aria-label="Large" size="lg" defaultFocusedValue={parseDate("2026-10-10")} />
      {SURFACES.map((surface) => (
        <section key={surface} data-surface={surface} className={`flex flex-col gap-3 p-3 ${surface}`}>
          {(["default", "ghost"] as const).map((variant) => (
            <div key={variant} data-variant={variant} className="flex flex-col gap-3">
              <TextField aria-label="Text" variant={variant} placeholder="Placeholder" />
              <SearchField aria-label="Search" variant={variant} placeholder="Placeholder" />
              <NumberField aria-label="Number" variant={variant} placeholder="Placeholder" />
              <CurrencyField aria-label="Currency" variant={variant} placeholder="Placeholder" />
              <ComboBox aria-label="Combo" variant={variant} items={items} placeholder="Placeholder" />
              <Select aria-label="Select" variant={variant} items={items} placeholder="Placeholder" />
              <DatePicker aria-label="Date" variant={variant === "ghost" ? "subtle" : variant} />
            </div>
          ))}
          <Checkbox>Check</Checkbox>
        </section>
      ))}
      <section aria-label="Rows" className="flex flex-col gap-3">
        {(["sm", "md", "lg"] as const).map((size) => [undefined, 1, 5].map((rows) => <Textarea key={`${size}${rows}`} aria-label={`${size} ${rows ?? "none"}`} size={size} rows={rows} />))}
      </section>
      <form aria-label="Sign in" className="flex flex-col gap-4" onSubmit={(event) => event.preventDefault()}>
        <Input aria-label="Work email" type="email" required />
        <Textarea aria-label="Reason" required />
        <TextField label="Password" type="password" isRequired />
        <button>Sign in</button>
      </form>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(<StrictMode><KitProvider locale={locale} messages={locale === "sq-AL" ? albanian : {}}><FieldParts /></KitProvider></StrictMode>);
