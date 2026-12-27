// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useEffect } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { manifest } from "../../manifest";
import { dataTableActions } from "../../components/data-table/data-table.actions";
import { AgentBridge, useAgentBridge } from "../bridge";
import { AgentDataTable } from "./data-table";
import type { AgentCommand, AgentResult } from "../types";

afterEach(cleanup);
const actor = { kind: "agent" as const, id: "rev", name: "Rev" };
const reviewer = { kind: "user" as const, id: "mira", name: "Mira" };
const data = [{ id: "ada", name: "Ada", role: "Engineer" }, { id: "grace", name: "Grace", role: "Lead" }];
const columns = [{ accessorKey: "name" as const, header: "Name", enableSorting: true }, { accessorKey: "role" as const, header: "Role" }];
const actionManifest = { ...manifest, components: manifest.components.map((component) => component.name === "DataTable" ? { ...component, actions: Object.entries(dataTableActions.actions).map(([name, action]) => ({ name, ...action })) } : component) };
let runner: (command: AgentCommand) => Promise<AgentResult>;
let sequence = 0;
function Runner() {
  const bridge = useAgentBridge()!;
  useEffect(() => { runner = bridge.run; }, [bridge]);
  return null;
}
const command = (action: string, args: unknown): AgentCommand => {
  const id = `table-${++sequence}`;
  return { id, idempotencyKey: id, target: { view: "DataTable", instance: "people" }, action, args, actor };
};
async function run(action: string, args: unknown) {
  let result!: AgentResult;
  await act(async () => { result = await runner(command(action, args)); });
  return result;
}

describe("AgentDataTable", () => {
  it("applies filter, sort and selection to the visible table without application mutations", async () => {
    render(<AgentBridge manifest={actionManifest}><Runner /><AgentDataTable instanceId="people" aria-label="People" data={data} columns={columns} selectable /></AgentBridge>);
    expect(await run("dataTable.sort", { column: "name", direction: "desc" })).toMatchObject({ status: "applied" });
    expect(screen.getAllByRole("rowheader").map((cell) => cell.textContent)).toEqual(["Grace", "Ada"]);
    expect(await run("dataTable.select", { ids: ["ada"] })).toMatchObject({ status: "applied" });
    expect(screen.getByLabelText("Select ada")).toBeChecked();
    expect(await run("dataTable.filter", { query: "Lead" })).toMatchObject({ status: "applied" });
    expect(screen.queryByText("Ada")).toBeNull();
    expect(screen.getByRole("rowheader", { name: "Grace" })).toBeInTheDocument();
    expect(await run("dataTable.filter", { query: "" })).toMatchObject({ status: "applied" });
    expect(screen.getByRole("rowheader", { name: "Ada" })).toBeInTheDocument();
  });

  it("rejects unavailable columns, rows and disabled selection before invoking callbacks", async () => {
    const onRowSelectionChange = vi.fn();
    render(<AgentBridge manifest={actionManifest}><Runner /><AgentDataTable instanceId="people" aria-label="People" data={data} columns={columns} onRowSelectionChange={onRowSelectionChange} /></AgentBridge>);
    expect(await run("dataTable.sort", { column: "missing", direction: "asc" })).toMatchObject({ status: "rejected" });
    expect(await run("dataTable.select", { ids: ["ada"] })).toMatchObject({ status: "rejected" });
    expect(await run("dataTable.select", { ids: ["missing"] })).toMatchObject({ status: "rejected" });
    expect(onRowSelectionChange).not.toHaveBeenCalled();
    expect(screen.getAllByRole("rowheader").map((cell) => cell.textContent)).toEqual(["Ada", "Grace"]);
  });

  it("leaves proposed view changes pending until a person accepts and emits their audit event", async () => {
    const onProposalDecision = vi.fn();
    render(<AgentBridge manifest={actionManifest} policy={{ defaults: { view: "propose" } }}><Runner /><AgentDataTable instanceId="people" aria-label="People" data={data} columns={columns} reviewer={reviewer} onProposalDecision={onProposalDecision} /></AgentBridge>);
    expect(await run("dataTable.filter", { query: "Ada" })).toMatchObject({ status: "proposed", proposalId: expect.any(String) });
    expect(screen.getByRole("rowheader", { name: "Grace" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Accept" }));
    await waitFor(() => expect(screen.queryByRole("rowheader", { name: "Grace" })).toBeNull());
    expect(onProposalDecision).toHaveBeenCalledWith(expect.objectContaining({ actor: reviewer, decision: "accepted", timestamp: expect.any(String) }));
  });

  it("rechecks row availability when a person accepts a pending selection", async () => {
    const onRowSelectionChange = vi.fn();
    const fixture = (rows: typeof data) => <AgentBridge manifest={actionManifest} policy={{ defaults: { view: "propose" } }}><Runner /><AgentDataTable instanceId="people" aria-label="People" data={rows} columns={columns} selectable reviewer={reviewer} onRowSelectionChange={onRowSelectionChange} /></AgentBridge>;
    const view = render(fixture(data));
    expect(await run("dataTable.select", { ids: ["ada"] })).toMatchObject({ status: "proposed" });
    view.rerender(fixture(data.filter((row) => row.id !== "ada")));
    fireEvent.click(screen.getByRole("button", { name: "Accept" }));
    await waitFor(() => expect(screen.getByText("Couldn't save the decision. Try again.")).toHaveAttribute("role", "alert"));
    expect(onRowSelectionChange).not.toHaveBeenCalled();
    expect(screen.getByLabelText("Select grace")).not.toBeChecked();
  });
  it("uses the current query callback when a delayed filter proposal is accepted", async () => {
    const first = vi.fn(); const latest = vi.fn();
    const fixture = (onQueryChange: typeof first) => <AgentBridge manifest={actionManifest} policy={{ defaults: { view: "propose" } }}><Runner /><AgentDataTable instanceId="people" aria-label="People" data={data} columns={columns} reviewer={reviewer} onQueryChange={onQueryChange} /></AgentBridge>;
    const view = render(fixture(first));
    expect(await run("dataTable.filter", { query: "Ada" })).toMatchObject({ status: "proposed" });
    view.rerender(fixture(latest));
    fireEvent.click(screen.getByRole("button", { name: "Accept" }));
    await waitFor(() => expect(latest).toHaveBeenCalledWith("Ada"));
    expect(first).not.toHaveBeenCalled();
    expect(screen.queryByRole("rowheader", { name: "Grace" })).toBeNull();
  });
});
