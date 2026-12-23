import { createRoot } from "react-dom/client";
import * as Kit from "@revido/kit";
import { componentMap } from "@revido/kit/compose";
import "./index.css";

// Uses every export of the core entries, so nothing they could bring along is shaken out of this bundle.
createRoot(document.getElementById("root")!).render(<p>{Object.keys({ ...Kit, ...componentMap }).length}</p>);
