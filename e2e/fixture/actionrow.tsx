import { createRoot } from "react-dom/client";
import { KitProvider } from "../../src/providers/kit-provider";
import { ActionRow } from "../../src/components/action-row/action-row";
import { Button } from "../../src/components/button/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "../../src/components/card/card";
import "./style.css";

const params = new URLSearchParams(location.search);
document.documentElement.classList.toggle("dark", params.get("theme") === "dark");
document.documentElement.dir = params.has("rtl") ? "rtl" : "ltr";
const width = Number(params.get("width") || 480);

// The primary Button is written first on purpose: the row must still put it last.
createRoot(document.getElementById("root")!).render(<KitProvider>
  <main className="flex min-h-screen flex-col gap-6 bg-background p-6 text-foreground">
    <div data-test="row" style={{ width }}>
      <ActionRow helper="Saved 2 minutes ago"><Button>Save</Button><Button variant="secondary">Cancel</Button><Button variant="outline">Preview</Button></ActionRow>
    </div>
    <div data-test="plain" style={{ width }}>
      <ActionRow><Button>Save</Button><Button variant="secondary">Cancel</Button></ActionRow>
    </div>
    <Card data-test="card" style={{ width }}>
      <CardHeader><CardTitle>Acme Studio billing</CardTitle></CardHeader>
      <CardContent>Net 30, invoiced monthly.</CardContent>
      <CardFooter><Button>Create invoice</Button><Button variant="outline">Open Xero</Button></CardFooter>
    </Card>
  </main>
</KitProvider>);
