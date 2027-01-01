import { useState, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { LayoutGrid, List, Rows3 } from "lucide-react";
import { KitProvider } from "../../src/providers/kit-provider";
import { KitThemeScope } from "../../src/providers/kit-theme-scope";
import { createTheme } from "../../src/tokens/theme";
import { createKitThemeSnapshot } from "../../src/tokens/theme-snapshot";
import { ColorPicker } from "../../src/components/color-picker/color-picker";
import { Command, CommandGroup, CommandItem, CommandList } from "../../src/components/command/command";
import { DataTable, type ColumnDef } from "../../src/components/data-table/data-table";
import { NumberField } from "../../src/components/number-field/number-field";
import { RadioCard, RadioCardGroup } from "../../src/components/radio-card/radio-card";
import { SearchField } from "../../src/components/search-field/search-field";
import { SegmentedControl } from "../../src/components/segmented-control/segmented-control";
import { Select } from "../../src/components/select/select";
import { Slider } from "../../src/components/slider/slider";
import { Switch } from "../../src/components/switch/switch";
import { Tab, TabList, TabPanel, Tabs } from "../../src/components/tabs/tabs";
import "./style.css";

/** The small controls, for what only a browser can prove: `?dir=rtl&theme=dark`. */
const params = new URLSearchParams(location.search);
const mode = params.get("theme") === "dark" ? "dark" : "light";
const dir = params.get("dir") === "rtl" ? "rtl" : "ltr";
document.documentElement.classList.toggle("dark", mode === "dark");
document.documentElement.dir = dir;

const lightBrand = createKitThemeSnapshot(createTheme({ name: "sun", colors: { brand: "#FACC15" } }), mode);
const SIZES = ["sm", "md", "lg"] as const;
const OPTIONS = [
  { value: "day", label: "Day", leading: { kind: "icon", icon: <List /> } },
  { value: "week", label: "Week", leading: { kind: "icon", icon: <Rows3 /> } },
  { value: "month", label: "Month", leading: { kind: "icon", icon: <LayoutGrid /> } },
] as const;
const ITEMS = [{ id: "a", label: "Anna" }, { id: "b", label: "Bea" }];
const ROWS = [{ id: "1", item: "Desk", qty: 2 }, { id: "2", item: "Lamp", qty: 5 }];
const COLUMNS: ColumnDef<(typeof ROWS)[number]>[] = [{ accessorKey: "item", header: "Item" }, { accessorKey: "qty", header: "Qty" }];

function Part({ name, children }: { name: string; children: ReactNode }) {
  return <section data-part={name} aria-label={name} className="flex min-w-0 flex-col items-start gap-8">{children}</section>;
}
function Segments({ size, iconOnly, className }: { size: (typeof SIZES)[number]; iconOnly?: boolean; className?: string }) {
  const [value, setValue] = useState<string>("week");
  return <SegmentedControl aria-label={`View ${size}`} size={size} iconOnly={iconOnly} value={value} onChange={setValue} options={OPTIONS} className={className} />;
}
function Switches({ name }: { name: string }) {
  return <div data-switches={name} className="flex gap-4">
    {SIZES.slice(0, 2).map((size) => <span key={size} className="flex gap-4"><Switch size={size} aria-label={`${name} ${size} off`} /><Switch size={size} aria-label={`${name} ${size} on`} defaultSelected /></span>)}
  </div>;
}

createRoot(document.getElementById("root")!).render(
  <KitProvider locale={dir === "rtl" ? "ar" : "en"}>
    <main className="flex min-h-screen flex-col gap-10 bg-background p-4 text-foreground">
      <Part name="switch"><Switches name="kit" /><KitThemeScope theme={lightBrand}><Switches name="light brand" /></KitThemeScope></Part>
      <Part name="segmented-control">{SIZES.map((size) => <Segments key={size} size={size} />)}<Segments size="md" iconOnly /><div data-narrow className="w-(--size-step-40)"><Segments size="md" /></div></Part>
      <Part name="tabs">{(["primary", "secondary"] as const).map((variant) => (["sm", "md"] as const).map((size) => <Tabs key={variant + size} size={size} variant={variant} defaultSelectedKey="a">
        <TabList aria-label={`${variant} ${size}`}><Tab id="a">One</Tab><Tab id="b">Two</Tab><Tab id="c">Three</Tab></TabList><TabPanel id="a">Panel</TabPanel>
      </Tabs>))}</Part>
      <Part name="select">{SIZES.map((size) => <Select key={size} size={size} aria-label={`Select ${size}`} items={ITEMS} defaultSelectedKey="a" className="w-(--size-step-60)" />)}</Part>
      <Part name="color-picker">{SIZES.map((size) => <ColorPicker key={size} size={size} aria-label={`Color ${size}`} value="#136F53" onChange={() => {}} />)}</Part>
      <Part name="number-field">{SIZES.map((size) => <NumberField key={size} size={size} aria-label={`Amount ${size}`} showStepper defaultValue={10} className="w-(--size-step-60)" />)}<NumberField data-narrow="" aria-label="Narrow" showStepper defaultValue={100} className="w-(--size-step-24)" /></Part>
      <Part name="search-field">{SIZES.map((size) => <SearchField key={size} size={size} aria-label={`Search ${size}`} defaultValue="Desk" className="w-(--size-step-60)" />)}</Part>
      <Part name="data-table"><DataTable aria-label="Stock" narrow="scroll" data={ROWS} columns={COLUMNS} /></Part>
      <Part name="command"><Command label="Go to" className="w-full border border-border"><CommandList><CommandGroup heading="Pages"><CommandItem>Home</CommandItem><CommandItem description="Everything you sent">Invoices</CommandItem><CommandItem>Settings</CommandItem></CommandGroup></CommandList></Command></Part>
      <Part name="slider"><Slider className="w-full" label="Width" showValue defaultValue={[20, 80]} /><Slider className="w-full" label="Gap" showValue defaultValue={[20, 80]} valueFormat={(value) => `${value} px`} /></Part>
      <Part name="radio-card"><RadioCardGroup className="w-full" label="Plan" defaultValue="a"><RadioCard value="a" title="Starter" description="For one person" /><RadioCard value="b" title="Team" description="For a small team" /><RadioCard value="c" title="Company" description="For everyone" /></RadioCardGroup><RadioCardGroup orientation="horizontal" className="w-full" label="Plans beside each other" defaultValue="a"><RadioCard value="a" title="Starter" description="For one person" /><RadioCard value="b" title="Team" description="For a small team that needs a longer line" /><RadioCard value="c" title="Company" /></RadioCardGroup></Part>
      <Part name="theme-scope"><div className="bg-primary p-4"><KitThemeScope theme={lightBrand}><span data-scope>Inside</span></KitThemeScope></div></Part>
    </main>
  </KitProvider>,
);
