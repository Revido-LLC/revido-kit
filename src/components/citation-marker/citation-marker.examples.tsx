"use client";

import { useState } from "react";
import { defineExamples } from "../../lib/examples";
import { CitationMarker } from "./citation-marker";

function CitationExample() {
  const [opened, setOpened] = useState<number | null>(null);
  return <div className="flex flex-col gap-2 text-body">
    <p>Three similar features took 7–8 points <CitationMarker number={1} title="ACME-APP-7" passage="This feature took eight story points." onOpen={setOpened} />.</p>
    {opened !== null ? <p role="status">Open source {opened}</p> : null}
  </div>;
}

export const { meta, examples } = defineExamples({
  component: "CitationMarker",
  samples: {
    CitationMarker: `<CitationMarker number={1} title="Delivery terms" passage="Orders leave the same day." locator="Page 2" onOpen={() => toast("Source opened")} />`,
  },
  category: "data-display",
  status: "beta",
  description: "A numbered source button with a quoted HoverCard preview and an open action.",
  preview: () => <CitationExample />,
  whenToUse: ["Show a numbered source beside a decision reason or agent contribution."],
  whenNotToUse: ["Uncited claims — label them as an assumption."],
  keyboard: ["Focus — preview source", "Enter / Space — open source", "Escape — close preview"],
  tokens: ["primary-text", "popover", "border", "ring"],
  related: ["HoverCard", "Sheet"],
}, [
  { name: "Cited reason",
  description: "Shows cited reason with CitationMarker. Use it to show a numbered source beside a decision reason or agent contribution.", render: () => <CitationExample />, code: '<CitationMarker number={1} title="ACME-APP-7" passage="This feature took eight story points." onOpen={openSource} />' },
]);
