import { defineAgentActions } from "../../agent/definitions";

export const stepDotsActions = defineAgentActions("StepDots", {
  "stepDots.goTo": {
    kind: "view",
    risk: "low",
    reversible: true,
    args: {
      type: "object",
      additionalProperties: false,
      required: ["step"],
      properties: {
        step: { type: "integer", minimum: 1, description: "One-based step index to activate." },
      },
    },
    describe: "Activate a one-based step in the sequence.",
  },
});
