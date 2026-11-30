import { Search } from "lucide-react";
import { createRoot } from "react-dom/client";
import { KitProvider } from "../../src/providers/kit-provider";
import { Button } from "../../src/components/button/button";
import { SearchTrigger } from "../../src/components/search-trigger/search-trigger";
import "./style.css";

const params = new URLSearchParams(location.search);
document.documentElement.classList.toggle("dark", params.get("theme") === "dark");
document.documentElement.dir = params.has("rtl") ? "rtl" : "ltr";

// Containers of different widths: the trigger's collapse follows the nearest one, not the viewport.
const WIDTHS = [240, 400, 700, 1000];
createRoot(document.getElementById("root")!).render(<KitProvider>
  <main className="flex min-h-screen flex-col gap-4 bg-background p-6 text-foreground">
    {WIDTHS.map((width) => <div key={width} data-frame={width} className="@container rounded-card border border-border-subtle p-2" style={{ width }}>
      <div className="flex items-center justify-end gap-2"><SearchTrigger label="Search Revido" shortcut="mod+k" expandFrom="md" data-testid={`trigger-${width}`} /></div>
    </div>)}
    {/* The app's old hack: a text-size Button forced narrower than its padding, justified to the start. */}
    <div className="flex items-center gap-2"><Button data-testid="forced" variant="outline" size="sm" aria-label="Search" className="w-9 justify-start"><Search /></Button></div>
  </main>
</KitProvider>);
