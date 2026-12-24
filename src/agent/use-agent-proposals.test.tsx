// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Button } from "../components/button/button";
import type { AgentProposalEvent } from "./proposal";
import type { AgentActionContext, AgentCommand, AgentResult } from "./types";
import { useAgentProposals } from "./use-agent-proposals";

afterEach(cleanup);
const actor = { kind: "agent" as const, id: "rev", name: "Rev" };
const reviewer = { kind: "user" as const, id: "mira", name: "Mira" };
function buildContext(id: string): AgentActionContext {
  const command: AgentCommand = { id, idempotencyKey: id, action: "propertyNumber.set", args: { value: 5 }, target: { record: { type: "task", id: "task-1" }, field: "hours" }, actor };
  return { command, decision: "propose", signal: new AbortController().signal };
}

function Fixture({ onApply, onDecision }: { onApply: () => void; onDecision: (event: AgentProposalEvent) => void }) {
  const [results, setResults] = useState<AgentResult[]>([]);
  const proposals = useAgentProposals({ instanceId: "hours", reviewer, onProposalDecision: onDecision });
  return <><Button onPress={() => { void proposals.handle(buildContext("first"), onApply, "set hours to 5", "5").then((result) => setResults((previous) => [...previous, result])); }}>First proposal</Button><Button onPress={() => { void proposals.handle(buildContext("second"), onApply, "set hours to 8", "8").then((result) => setResults((previous) => [...previous, result])); }}>Second proposal</Button><pre aria-label="Results">{JSON.stringify(results)}</pre>{proposals.propertyProposal}</>;
}

describe("useAgentProposals", () => {
  it("retains a proposal and refuses acceptance after its command lifetime is aborted", async () => {
    const lifetime = new AbortController();
    const context = { ...buildContext("lifetime"), signal: lifetime.signal };
    const onApply = vi.fn();
    const onDecision = vi.fn();
    function LifetimeFixture() {
      const proposals = useAgentProposals({ instanceId: "hours", target: context.command.target, reviewer, onProposalDecision: onDecision });
      return <><Button onPress={() => { void proposals.handle(context, onApply, "set hours to 5", "5"); }}>Propose</Button>{proposals.propertyProposal}</>;
    }
    render(<LifetimeFixture />);
    fireEvent.click(screen.getByRole("button", { name: "Propose" }));
    lifetime.abort();
    fireEvent.click(screen.getByRole("button", { name: "Accept suggestion" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("This suggestion's target is no longer mounted");
    expect(screen.getByRole("status")).toHaveTextContent("Rev suggests 5");
    expect(onApply).not.toHaveBeenCalled();
    expect(onDecision).not.toHaveBeenCalled();
  });

  it("retains an outstanding suggestion when another command arrives", async () => {
    const onApply = vi.fn();
    render(<Fixture onApply={onApply} onDecision={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "First proposal" }));
    fireEvent.click(screen.getByRole("button", { name: "Second proposal" }));
    await waitFor(() => expect(screen.getByLabelText("Results")).toHaveTextContent('"reason":"pending-proposal"'));
    expect(screen.getByRole("status")).toHaveTextContent("Rev suggests 5");
    expect(onApply).not.toHaveBeenCalled();
  });

  it("does not repeat the write when an audit callback fails and the person retries acceptance", async () => {
    const onApply = vi.fn();
    const onDecision = vi.fn().mockRejectedValueOnce(new Error("audit unavailable")).mockResolvedValueOnce(undefined);
    render(<Fixture onApply={onApply} onDecision={onDecision} />);
    fireEvent.click(screen.getByRole("button", { name: "First proposal" }));
    fireEvent.click(screen.getByRole("button", { name: "Accept suggestion" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Couldn't save the decision");
    fireEvent.click(screen.getByRole("button", { name: "Accept suggestion" }));
    await waitFor(() => expect(screen.queryByRole("status")).toBeNull());
    expect(onApply).toHaveBeenCalledOnce();
    expect(onDecision).toHaveBeenCalledTimes(2);
  });

  it("cannot record rejection after an accepted write merely because its audit callback failed", async () => {
    const onApply = vi.fn();
    const onDecision = vi.fn().mockRejectedValue(new Error("audit unavailable"));
    render(<Fixture onApply={onApply} onDecision={onDecision} />);
    fireEvent.click(screen.getByRole("button", { name: "First proposal" }));
    fireEvent.click(screen.getByRole("button", { name: "Accept suggestion" }));
    await screen.findByRole("alert");
    fireEvent.click(screen.getByRole("button", { name: "Reject suggestion" }));
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Rev suggests 5"));
    expect(onApply).toHaveBeenCalledOnce();
    expect(onDecision).toHaveBeenCalledOnce();
    expect(onDecision).toHaveBeenCalledWith(expect.objectContaining({ decision: "accepted" }));
  });
});
