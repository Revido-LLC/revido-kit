// A server component: no "use client". Importing pure components and cn from
// the package root must not drag client-only code into the server graph, and
// formatAmount must run here (a client reference would throw when called).
import { Badge, Card, cn, formatAmount } from "@revido-llc/kit";
import { Demo } from "./demo";

export default function Page() {
  return (
    <main>
      <Card data-testid="server-card" className={cn("m-6 p-4", "gap-2")}>
        <Badge tone="success">Server badge</Badge>
        <p data-testid="server-amount">{formatAmount(-5, { locale: "en-US", format: { style: "currency", currency: "USD" } })}</p>
      </Card>
      <Demo />
    </main>
  );
}
