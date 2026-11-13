import { defineExamples } from "../../lib/examples";
import { Badge } from "../badge/badge";
import { ProjectCard } from "./project-card";

export const { meta, examples } = defineExamples({
  component: "ProjectCard", category: "data-display", status: "beta",
  description: "A project summary with optional status, context and metric.",
  whenToUse: ["Show project summaries or metrics in a grid."],
  whenNotToUse: ["For a generic metric, use StatCard; for unrelated content use Card."],
  tokens: ["card", "border", "radius-card"], related: ["Card", "StatCard", "Badge"],
  controls: { size: { type: "select", options: ["compact", "standard"], default: "standard" } },
  preview: () => <ProjectCard size="compact" title="Client portal" metric={{ label: "Labour cost", value: "$6,043" }} />,
  playground: ({ size }) => <ProjectCard size={size as "compact" | "standard"} title="Client portal" metric={{ label: "Labour cost", value: "$6,043" }} />,
}, [
  { name: "Project metrics", render: () => <ProjectCard size="compact" title="Client portal" metric={{ label: "Labour cost", value: "$6,043" }} />, code: '<ProjectCard size="compact" title="Client portal" metric={{ label: "Labour cost", value: "$6,043" }} />' },
  { name: "Project context", render: () => <ProjectCard title="Website" subtitle="Revido" status={<Badge tone="success">On track</Badge>} metric={{ label: "Scope", value: "12 features" }}>Delivery team: 4 people</ProjectCard>, code: '<ProjectCard title="Website" subtitle="Revido" status={<Badge tone="success">On track</Badge>}>Delivery team: 4 people</ProjectCard>' },
]);
