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
      description: "Watch the very top of the window. Fast work (< 120ms) shows nothing.",
      render: () => <Simulation />,
      code: `<TopProgressBar active={isNavigating} />
// Next.js root layout:
<NextTopProgressBar />`,
    },
  ],
);

function Simulation() {
  const [active, setActive] = useState(false);
  const run = (ms: number) => {
    setActive(true);
    setTimeout(() => setActive(false), ms);
  };
  return (
    <div className="flex gap-2">
      <TopProgressBar active={active} />
      <Button variant="outline" onPress={() => run(1500)}>
        Slow (1.5s)
      </Button>
      <Button variant="outline" onPress={() => run(80)}>
        Fast (80ms)
      </Button>
    </div>
  );
}
