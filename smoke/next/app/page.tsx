// A server component: no "use client". Importing pure components and cn from
// the package root must not drag client-only code into the server graph, and
// formatAmount must run here (a client reference would throw when called).
import { Badge, Card, cn, formatAmount } from "@revido/kit";
import { Demo } from "./demo";

export default function Page() {
  return (
    <main className="flex flex-col p-6">
      <Card data-testid="server-card" padding="md" className={cn("flex flex-col", "gap-2")}>
        <Badge tone="success">Server badge</Badge>
        <p data-testid="server-amount">{formatAmount(-5, { locale: "en-US", format: { style: "currency", currency: "USD" } })}</p>
      </Card>
      <Demo />
    </main>
  );
}
