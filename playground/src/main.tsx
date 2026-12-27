import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Badge, Card, KitProvider } from "@revido/kit";
import { Demo } from "./demo";
import "./pdf-loader";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <KitProvider navigate={(href) => window.history.pushState(null, "", href)}>
      <div className="p-6">
        <Card data-testid="server-card" padding="md">
          <Badge tone="success">Server badge</Badge>
        </Card>
      </div>
      <Demo />
    </KitProvider>
  </StrictMode>,
);
