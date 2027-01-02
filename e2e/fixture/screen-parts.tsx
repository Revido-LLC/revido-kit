import { useState, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { parseDate } from "@internationalized/date";
import { AuthLayout, Button, Calendar, Card, CardContent, Checkbox, CheckboxGroup, DataTable, Dialog, DialogBody, DialogHeader, DialogTitle, KitProvider, Menu, MenuItem, MenuTrigger, RangeCalendar, RecordDrawer, Sidebar, SidebarAccount, SidebarContent, SidebarFooter, SidebarProvider, Tab, TabList, TabPanel, Tabs, TimeSlotPicker, Toaster, toast, useConfirm, type ColumnDef } from "../../src";
import { showPart } from "./show-part";
import "./style.css";

/** Parts that only show a fault in a whole screen: `?part=table&theme=dark&dir=rtl`. */
const query = new URLSearchParams(location.search);
const dir = query.get("dir") === "rtl" ? "rtl" : "ltr";
document.documentElement.classList.toggle("dark", query.get("theme") === "dark");
document.documentElement.dir = dir;

const VISITS = [{ id: "1", time: "09:00", client: "Ada Jansen", room: "North" }, { id: "2", time: "09:30", client: "Bo Peters", room: "North" }, { id: "3", time: "10:00", client: "Cy Visser", room: "South" }];
const COLUMNS: ColumnDef<(typeof VISITS)[number]>[] = [{ accessorKey: "time", header: "Time" }, { accessorKey: "client", header: "Client" }, { accessorKey: "room", header: "Room" }];
const LONG = "Replace the heating pumps and the control cabinet in the basement of the north building before the winter inspection, and train the technicians of the night shift";

function Record() {
  const [isOpen, setOpen] = useState(true);
  return <>
    <Button onPress={() => setOpen(true)}>Open record</Button>
    <RecordDrawer isOpen={isOpen} onOpenChange={setOpen} recordType="probe" size={(query.get("size") ?? "record") as "record" | "md" | "sm"} title={query.has("long") ? LONG : "Short title"} recordId={query.has("id") ? { label: "JOB-12", copyValue: "/jobs/12" } : undefined}>
      <div className="p-4"><Button>Inside</Button></div>
    </RecordDrawer>
  </>;
}
function Ask() {
  const confirm = useConfirm();
  const [tries, setTries] = useState(0);
  return <><Button onPress={() => void confirm({ danger: true, title: "Delete the visit?", description: "You can't undo this.", onConfirm: async () => { await new Promise((done) => setTimeout(done, 100)); setTries((count) => count + 1); if (!query.has("works")) throw new Error("offline"); } })}>Delete visit</Button><output>{tries}</output></>;
}
const grouped = (row: (typeof VISITS)[number], previous?: (typeof VISITS)[number]) => row.room === previous?.room ? null : `Room ${row.room}`;

const PARTS: Record<string, () => ReactNode> = {
  table: () => <>
    <DataTable aria-label="Visits" data={VISITS} columns={COLUMNS} narrowColumns={query.has("named") ? { client: "title" } : undefined} selectable={query.has("select")} renderGroupHeader={grouped} />
    <Card><DataTable aria-label="Visits on a card" data={VISITS} columns={COLUMNS} renderGroupHeader={grouped} /></Card>
  </>,
  loading: () => <DataTable aria-label="Visits" data={[]} columns={COLUMNS} loading selectable />,
  auth: () => <AuthLayout layout={query.has("centered") ? "centered" : "split"} title="Sign in to your account" description="Use your work email." className="min-h-screen"><Card><CardContent><Button className="w-full">Continue</Button></CardContent></Card></AuthLayout>,
  touch: () => <div className="flex flex-col items-start gap-14 py-10">
    <Button data-hit="button">Save</Button>
    <Tabs defaultSelectedKey="a"><TabList aria-label="Views"><Tab id="a" data-hit="tab">One</Tab><Tab id="b">Two</Tab></TabList><TabPanel id="a">Panel</TabPanel></Tabs>
    <Checkbox data-hit="checkbox">Send me news</Checkbox>
    <Checkbox data-hit="checkbox-bare" aria-label="Bare" />
    <CheckboxGroup label="Days"><Checkbox value="a" data-hit="group-first">Monday</Checkbox><Checkbox value="b" data-hit="group-middle">Tuesday</Checkbox><Checkbox value="c" data-hit="group-last">Wednesday</Checkbox></CheckboxGroup>
    <MenuTrigger><Button>Actions</Button><Menu aria-label="Actions"><MenuItem data-hit="menu-item">Rename</MenuItem><MenuItem data-hit="menu-item-2">Duplicate</MenuItem><MenuItem tone="danger">Delete</MenuItem></Menu></MenuTrigger>
  </div>,
  record: () => <Record />,
  times: () => <><TimeSlotPicker label="Monday 12 January" isGrouped timeZone="UTC" slots={["09:00", "10:00", "14:00"].map((time) => ({ start: `2026-01-12T${time}:00Z` }))} /></>,
  calendar: () => <Dialog isOpen size="sm"><DialogHeader><DialogTitle>Choose a day</DialogTitle></DialogHeader><DialogBody><Calendar aria-label="Day" size={query.get("size") === "md" ? "md" : "lg"} defaultValue={parseDate("2026-01-12")} className={query.has("wide") ? "w-full" : undefined} /></DialogBody></Dialog>,
  range: () => <RangeCalendar aria-label="Stay" className="w-full" defaultValue={{ start: parseDate("2026-01-12"), end: parseDate("2026-01-21") }} />,
  confirm: () => <Ask />,
  toast: () => <><Button onPress={() => toast.success("Saved")}>Save</Button><Toaster /></>,
  sidebar: () => <SidebarProvider><Sidebar><SidebarContent>{null}</SidebarContent><SidebarFooter><SidebarAccount name="Ada Jansen" description="North Studio" menu={<Menu aria-label="Account"><MenuItem>Sign out</MenuItem></Menu>} /></SidebarFooter></Sidebar></SidebarProvider>,
};

const part = query.get("part") ?? "table";
createRoot(document.getElementById("root")!).render(
  <KitProvider locale={dir === "rtl" ? "ar" : "en"}>{part === "auth" ? showPart(PARTS, part) : <main className="flex min-h-screen flex-col gap-8 bg-background p-4 text-foreground">{showPart(PARTS, part)}</main>}</KitProvider>,
);
