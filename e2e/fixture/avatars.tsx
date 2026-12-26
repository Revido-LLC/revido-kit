import "./style.css";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server.browser";
import { Avatar } from "../../src";

/** Drawn as a server page first; the test decides when React takes over. */
function Page() {
  return (
    <div className="grid gap-4 p-4">
      <Avatar name="Ada Lovelace" src="/photo/ada.svg" size="xl" badge={<i />} badgeLabel="Online" />
      <Avatar name="Grace Hopper" src="/photo/missing.svg" size="xl" />
      <div style={{ height: 6000 }} />
      <Avatar name="Linus Torvalds" src="/photo/linus.svg" size="xl" />
    </div>
  );
}

const root = document.getElementById("root")!;
root.innerHTML = renderToString(<Page />);
Object.assign(window, { hydrate: () => hydrateRoot(root, <Page />) });
