import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { KitProvider } from "@revido/kit";
import { PdfDemo } from "./pdf-demo";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <KitProvider><PdfDemo /></KitProvider>
  </StrictMode>,
);
