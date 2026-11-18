"use client";

import { defineExamples } from "../../lib/examples";
import { OverlayHost } from "../../providers/overlay-host";
import { Button } from "../button/button";

export const { meta, examples } = defineExamples({
  component: "OverlayHost",
  category: "overlays",
  status: "stable",
  description: "Portal boundary that keeps Kit overlays inside a foreign modal's content.",
  whenToUse: ["Place inside a non-Kit dialog or sheet when Kit menus and popovers must stay inside its focus boundary."],
  whenNotToUse: ["Kit Dialog and Sheet already manage their own overlay boundary."],
  keyboard: ["The host adds no focus stop; nested overlays keep their own Escape, Tab and arrow-key behaviour."],
  related: ["Dialog", "Popover", "Menu"],
  preview: () => <OverlayHost><Button>Open menu</Button></OverlayHost>,
}, [
  {
    name: "Inside a foreign modal",
    description: "Hosts a Kit control's portals within a foreign modal; use it when that modal confines focus and pointer events to its content.",
    render: () => <OverlayHost><Button>Open menu</Button></OverlayHost>,
    code: `<OverlayHost><Button>Open menu</Button></OverlayHost>`,
  },
]);
