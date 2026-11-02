// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PropertyProposal, RecordProposal } from "./proposal";

afterEach(() => { cleanup(); vi.useRealTimers(); });

const author = { kind: "agent" as const, id: "rev", name: "Rev" };
const reviewer = { kind: "user" as const, id: "person", name: "Mira" };
const proposal = { id: "suggestion-1", commandId: "command-1", actor: author, description: "change the status", value: "Done" };

describe("PropertyProposal", () => {
  it("shows a ghost value and emits the person's accept decision with a timestamp", async () => {
    const onDecision = vi.fn();
    render(<PropertyProposal proposal={proposal} reviewer={reviewer} onDecision={onDecision} />);
    expect(screen.getByRole("status")).toHaveTextContent("Rev suggests Done");
    expect(screen.getByText("Done")).toHaveAttribute("data-slot", "agent-ghost-value");
    fireEvent.click(screen.getByRole("button", { name: "Accept suggestion" }));
    await waitFor(() => expect(onDecision).toHaveBeenCalledOnce());
    expect(onDecision.mock.calls[0]![0]).toEqual({ proposalId: "suggestion-1", commandId: "command-1", decision: "accepted", actor: reviewer, timestamp: expect.any(String) });
    expect(Number.isNaN(Date.parse(onDecision.mock.calls[0]![0].timestamp))).toBe(false);
  });

  it("emits a rejection without applying a value", async () => {
    const onDecision = vi.fn();
    render(<PropertyProposal proposal={proposal} reviewer={reviewer} onDecision={onDecision} />);
    fireEvent.click(screen.getByRole("button", { name: "Reject suggestion" }));
    await waitFor(() => expect(onDecision).toHaveBeenCalledWith(expect.objectContaining({ decision: "rejected", actor: reviewer })));
  });

  it("keeps the suggestion and exposes a retry when the app fails to save", async () => {
    const onDecision = vi.fn().mockRejectedValueOnce(new Error("offline")).mockResolvedValueOnce(undefined);
    render(<PropertyProposal proposal={proposal} reviewer={reviewer} onDecision={onDecision} />);
    fireEvent.click(screen.getByRole("button", { name: "Accept suggestion" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Couldn't save the decision");
    expect(screen.getByRole("status")).toHaveTextContent("Rev suggests Done");
    fireEvent.click(screen.getByRole("button", { name: "Accept suggestion" }));
    await waitFor(() => expect(onDecision).toHaveBeenCalledTimes(2));
  });

  it("requires a human reviewer", () => {
    const onDecision = vi.fn();
    render(<PropertyProposal proposal={proposal} reviewer={author} onDecision={onDecision} />);
    expect(screen.getByRole("button", { name: "Accept suggestion" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Accept suggestion" }));
    expect(onDecision).not.toHaveBeenCalled();
  });
});

describe("RecordProposal", () => {
  it("uses the record decision bar and emits an auditable rejection", async () => {
    const onDecision = vi.fn();
    render(<RecordProposal proposal={proposal} reviewer={reviewer} onDecision={onDecision} />);
    expect(screen.getByText("Rev suggests change the status").closest('[data-slot="record-decision-bar"]')).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Reject" }));
    await waitFor(() => expect(onDecision).toHaveBeenCalledWith(expect.objectContaining({ decision: "rejected", actor: reviewer })));
  });
});
