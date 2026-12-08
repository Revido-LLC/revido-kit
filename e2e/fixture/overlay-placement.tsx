import { useState } from "react";
import { createRoot } from "react-dom/client";
import { parseDate } from "@internationalized/date";
import { KitProvider } from "../../src/providers/kit-provider";
import { Button } from "../../src/components/button/button";
import { DatePicker } from "../../src/components/date-picker/date-picker";
import { FilterButton, type FilterField, type FilterValue } from "../../src/components/filter-bar/filter-bar";
import { Menu, MenuItem, MenuTrigger } from "../../src/components/menu/menu";
import { Select } from "../../src/components/select/select";
import { Sheet, SheetBody, SheetHeader, SheetTitle, type SheetSize } from "../../src/components/sheet/sheet";
import "./style.css";

const FIELDS: FilterField[] = [
  { id: "status", label: "Status", options: [{ value: "open", label: "Open" }, { value: "paid", label: "Paid" }, { value: "void", label: "Void" }] },
  { id: "owner", label: "Owner", options: [{ value: "ana", label: "Ana" }, { value: "bo", label: "Bo" }] },
];
const CURRENCIES = [{ id: "eur", label: "Euro" }, { id: "usd", label: "US dollar" }, { id: "gbp", label: "Pound" }];

/** A right Sheet whose body puts each floating control at the left or right edge of the panel. */
function OverlayPlacementFixture() {
  const params = new URLSearchParams(location.search);
  const size = (params.get("size") ?? "lg") as SheetSize;
  const align = params.get("align") === "start" ? "justify-start" : "justify-end";
  const [filters, setFilters] = useState<FilterValue>({});
  const [date, setDate] = useState(parseDate("2027-01-04"));
  const [open, setOpen] = useState(true);
  return (
    <Sheet isOpen={open} onOpenChange={setOpen} size={size} aria-label="Invoice">
      <SheetHeader><SheetTitle>Invoice</SheetTitle></SheetHeader>
      <SheetBody>
        <div className={`flex ${align}`}><FilterButton fields={FIELDS} value={filters} onChange={setFilters} /></div>
        <div className={`flex ${align}`}>
          <DatePicker aria-label="Invoice date" value={date} onChange={(next) => next && setDate(next as typeof date)} displayFormat="day-month" />
        </div>
        <div className={`flex ${align}`}>
          <MenuTrigger>
            <Button variant="secondary" size="sm">Add line</Button>
            <Menu aria-label="Add line"><MenuItem id="service">Service</MenuItem><MenuItem id="expense">Expense</MenuItem><MenuItem id="discount">Discount</MenuItem></Menu>
          </MenuTrigger>
        </div>
        <div className={`flex ${align}`}><Select label="Currency" items={CURRENCIES} /></div>
        <div className="h-(--size-step-96)" />
      </SheetBody>
    </Sheet>
  );
}

createRoot(document.getElementById("root")!).render(<KitProvider locale="en-US"><OverlayPlacementFixture /></KitProvider>);
