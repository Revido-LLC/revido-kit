import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Badge, Card, KitProvider } from "@revido/kit";
import { Demo } from "./demo";
import "./pdf-loader";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <KitProvider navigate={(href) => window.history.pushState(null, "", href)}>
      <Card data-testid="server-card" className="m-6 p-4">
        <Badge tone="success">Server badge</Badge>
      </Card>
      <Demo />
    </KitProvider>
  </StrictMode>,
);
