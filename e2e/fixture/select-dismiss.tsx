import { createRoot } from "react-dom/client";
import { KitProvider } from "../../src/providers/kit-provider";
import { Button } from "../../src/components/button/button";
import { Select } from "../../src/components/select/select";
import "./style.css";

const CURRENCIES = [{ id: "eur", label: "Euro" }, { id: "usd", label: "US dollar" }];

createRoot(document.getElementById("root")!).render(
  <KitProvider locale="en-US">
    <div className="flex flex-col items-start gap-6 p-6">
      <Button variant="outline">Other control</Button>
      <div className="w-(--size-step-64)"><Select label="Currency" items={CURRENCIES} /></div>
    </div>
  </KitProvider>,
);
