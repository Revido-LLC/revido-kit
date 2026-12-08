import { parseDate } from "@internationalized/date";
import { createRoot } from "react-dom/client";
import { KitProvider } from "../../src/providers/kit-provider";
import { DatePicker } from "../../src/components/date-picker/date-picker";
import { NumberField } from "../../src/components/number-field/number-field";
import { TextField } from "../../src/components/input/text-field";
import "./style.css";

/** Wide date, amount and unit fields in a drawer-sized column (the invoice drawer case). */
function FieldFormatFixture() {
  const params = new URLSearchParams(location.search);
  const dark = params.get("theme") === "dark";
  return (
    <main className={`${dark ? "dark " : ""}flex w-(--drawer-width-md) flex-col gap-4 bg-background p-4`} style={dark ? { colorScheme: "dark" } : undefined}>
      <DatePicker label="Invoice date" displayFormat="day-month" defaultValue={parseDate("2027-01-04")} />
      <DatePicker label="Due date" displayFormat="month-day" defaultValue={parseDate("2027-01-28")} />
      <DatePicker label="Numeric" defaultValue={parseDate("2027-01-04")} />
      <TextField label="Unit price" startAdornment="€" endAdornment="EUR" defaultValue="1200.00" inputClassName="text-end" />
      <NumberField label="Amount" align="end" startAdornment="€" endAdornment="EUR" defaultValue={1234.5} />
      <NumberField label="Rate" align="end" endAdornment="%" showStepper defaultValue={21} />
    </main>
  );
}

createRoot(document.getElementById("root")!).render(<KitProvider locale="en-US"><FieldFormatFixture /></KitProvider>);
