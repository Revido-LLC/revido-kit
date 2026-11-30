import { Bell, Search, Sparkles } from "lucide-react";
import { useState } from "react";
import { createRoot } from "react-dom/client";
import { KitProvider } from "../../src/providers/kit-provider";
import { Avatar } from "../../src/components/avatar/avatar";
import { Button } from "../../src/components/button/button";
import { FilterButton, type FilterValue } from "../../src/components/filter-bar/filter-bar";
import { DEMO_FIELDS } from "../../src/components/filter-bar/view-controls.demo";
import { PageBar, PageBarItem } from "../../src/components/page/page-bar";
import { PageProvider } from "../../src/components/page/page-context";
import { PageHeader } from "../../src/components/page/page-header";
import { SearchField } from "../../src/components/search-field/search-field";
import { SidebarProvider, SidebarTrigger } from "../../src/components/sidebar/sidebar";
import { ViewToolbar } from "../../src/components/view-toolbar/view-toolbar";
import "./style.css";

const params = new URLSearchParams(location.search);
document.documentElement.classList.toggle("dark", params.get("theme") === "dark");
document.documentElement.dir = params.has("rtl") ? "rtl" : "ltr";
// The className hacks an app used to need; the bar must not break when they are still passed.
const LEGACY = "max-sm:h-auto max-sm:[&>div]:flex-wrap max-sm:[&>div]:gap-y-1 max-sm:[&>div]:py-2 max-sm:[&>div>div:first-child]:basis-full max-sm:[&>div>div:last-child]:ml-auto max-sm:[&_*:has(>h1)]:flex-1 max-sm:[&_h1]:flex-1";

function Shell() {
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<FilterValue>({});
  const title = params.get("title") ?? "Invoices";
  return <SidebarProvider><PageProvider><div className="flex min-h-screen flex-col bg-background text-foreground">
    <PageBar
      className={params.has("legacy") ? LEGACY : undefined}
      crumbs={[{ label: "Billing", href: "#" }, { label: title }]}
      leading={<SidebarTrigger label="Open menu" />}
      trailing={<>
        <PageBarItem priority="high"><Button variant="ghost" size="icon-sm" aria-label="Search"><Search /></Button></PageBarItem>
        <PageBarItem priority="low"><Button variant="ghost" size="sm" aria-label="Rev"><Sparkles /> Rev</Button></PageBarItem>
        <Button variant="ghost" size="icon-sm" aria-label="Notifications"><Bell /></Button>
        <Button variant="ghost" size="icon-sm" aria-label="Account menu"><Avatar name="Rod Rodrig" size="md" /></Button>
      </>}
    />
    <PageHeader title={title} count={51} primaryAction={{ label: "New invoice" }} secondaryActions={[{ label: "Export" }]} />
    <div className="p-4 md:px-6">
      <ViewToolbar aria-label="Invoice filters" actions={<Button size="sm" variant="ghost">Export</Button>}>
        <SearchField aria-label="Search invoices" placeholder="Search invoices…" value={query} onChange={setQuery} />
        <FilterButton fields={DEMO_FIELDS} value={filters} onChange={setFilters} />
      </ViewToolbar>
    </div>
  </div></PageProvider></SidebarProvider>;
}

createRoot(document.getElementById("root")!).render(<KitProvider><Shell /></KitProvider>);
