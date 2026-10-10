import { useState } from "react";
import { defineExamples } from "../../lib/examples";
import { Button } from "../button/button";
import { TopProgressBar } from "./top-progress-bar";

export const { meta, examples } = defineExamples(
  {
    component: "TopProgressBar",
    category: "feedback",
    status: "stable",
    description: "2px primary bar at the top of the viewport for page-level loading; hidden for work under 120ms.",
    whenToUse: ["Navigations and route-level data loads (Next apps: NextTopProgressBar from @revido-llc/kit/next)."],
    whenNotToUse: ["Loading inside a region — use Skeleton.", "Button work — use Button `loading`."],
    tokens: ["primary", "duration-slow", "z-toast"],
    related: ["Skeleton", "Spinner"],
    controls: { active: { type: "boolean", default: false } },
    playground: ({ active }) => <TopProgressBar active={active} />,
  },
  [
    {
      name: "Simulated navigation",
      description: "The bar runs along the top of this preview (in an app it pins to the top of the viewport). Fast work (< 120ms) shows nothing.",
      render: () => <Simulation />,
      code: `<TopProgressBar active={isNavigating} />
// Next.js root layout:
<NextTopProgressBar />`,
    },
  ],
);

function Simulation() {
  const [active, setActive] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const run = (ms: number) => {
    setStatus(ms >= 120 ? `Loading… (${ms / 1000}s)` : null);
    setActive(true);
    setTimeout(() => {
      setActive(false);
      setStatus(ms >= 120 ? `Done in ${ms / 1000}s` : `Done in ${ms}ms — no bar: it finished before the 120ms delay`);
    }, ms);
  };
  return (
    <div className="relative flex w-72 flex-col items-center gap-2 overflow-hidden rounded-control pt-4">
      <TopProgressBar active={active} className="absolute" />
      <div className="flex gap-2">
        <Button variant="outline" onPress={() => run(1500)}>
          Slow (1.5s)
        </Button>
        <Button variant="outline" onPress={() => run(80)}>
          Fast (80ms)
        </Button>
      </div>
      <p role="status" aria-live="polite" className="min-h-4 text-xs text-foreground-tertiary">{status}</p>
    </div>
  );
}
