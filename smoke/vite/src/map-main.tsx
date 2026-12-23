import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { KitProvider } from "@revido/kit";
import { MapDemo } from "./map-demo";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <KitProvider><MapDemo /></KitProvider>
  </StrictMode>,
);
