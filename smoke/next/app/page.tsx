// A server component: no "use client". Importing pure components and cn from
// the package root must not drag client-only code into the server graph.
import { Badge, Card, cn } from "@revido-llc/kit";
import { Demo } from "./demo";

export default function Page() {
  return (
    <main>
      <Card data-testid="server-card" className={cn("m-6 p-4", "gap-2")}>
        <Badge tone="success">Server badge</Badge>
      </Card>
      <Demo />
    </main>
  );
}
