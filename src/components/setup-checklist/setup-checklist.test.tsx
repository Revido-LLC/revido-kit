// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SetupChecklist, type SetupChecklistStep } from "./setup-checklist";

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const SAMPLE_STEPS: SetupChecklistStep[] = [
  {
    id: "connect-bank",
    title: "Connect bank feed",
    description: "Sync daily transactions automatically.",
    done: true,
    actionLabel: "Manage",
    href: "/settings/bank",
  },
  {
    id: "link-clients",
    title: "Link client accounts",
    description: "Match active clients to billing profiles.",
    done: false,
    actionLabel: "Review clients",
    href: "/clients",
    pendingLabel: "Still to link",
    pending: [
      { id: "acme", name: "Acme Corp", href: "/clients/acme" },
      { id: "globex", name: "Globex", href: "/clients/globex" },
      { id: "initech", name: "Initech", href: "/clients/initech" },
      { id: "umbrella", name: "Umbrella", href: "/clients/umbrella" },
      { id: "soylent", name: "Soylent", href: "/clients/soylent" },
    ],
  },
  {
    id: "schedule-run",
    title: "Schedule invoice run",
    done: false,
    actionLabel: "Configure",
    href: "/billing/schedule",
  },
];

describe("SetupChecklist", () => {
  it("renders title, description, progress summary, and ordered steps", () => {
    const { container } = render(
      <SetupChecklist
        title="Billing setup"
        description="Finish these steps before the next cycle."
        steps={SAMPLE_STEPS}
      />,
    );

    expect(container.querySelector('[data-slot="setup-checklist"]')).toBeInTheDocument();
    expect(screen.getByText("Billing setup")).toBeInTheDocument();
    expect(screen.getByText("Finish these steps before the next cycle.")).toBeInTheDocument();
    expect(screen.getByText("1/3")).toBeInTheDocument();

    const list = screen.getByRole("list");
    expect(list.tagName).toBe("OL");
    const rows = within(list).getAllByRole("listitem");
    expect(rows).toHaveLength(3);
  });

  it("styles completed steps with a Done badge and only promotes the first incomplete step to primary", () => {
    const { container } = render(
      <SetupChecklist title="Billing setup" steps={SAMPLE_STEPS} />,
    );

    const rows = Array.from(
      container.querySelectorAll<HTMLLIElement>('[data-slot="setup-checklist-step"]'),
    );
    expect(rows).toHaveLength(3);

    // Step 1: done -> success badge, no action button
    expect(rows[0]).toHaveAttribute("data-done", "true");
    expect(within(rows[0]!).getByText("Done")).toBeInTheDocument();
    expect(within(rows[0]!).queryByText("Manage")).not.toBeInTheDocument();
    expect(within(rows[0]!).getByText("Connect bank feed").className).toContain(
      "text-foreground-secondary",
    );

    // Step 2: first incomplete -> primary button
    expect(rows[1]).toHaveAttribute("data-done", "false");
    const firstAction = within(rows[1]!).getByRole("link", { name: "Review clients" });
    expect(firstAction).toHaveAttribute("href", "/clients");
    expect(firstAction.className).toContain("bg-primary");
    expect(within(rows[1]!).getByText("Link client accounts").className).toContain(
      "text-foreground",
    );

    // Step 3: second incomplete -> secondary button
    const secondAction = within(rows[2]!).getByRole("link", { name: "Configure" });
    expect(secondAction).toHaveAttribute("href", "/billing/schedule");
    expect(secondAction.className).toContain("bg-secondary");
  });

  it("caps pending chips at maxPending and renders overflow badge", () => {
    render(<SetupChecklist title="Billing setup" steps={SAMPLE_STEPS} />);

    expect(screen.getByText("Still to link")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Acme Corp" })).toHaveAttribute("href", "/clients/acme");
    expect(screen.getByRole("link", { name: "Globex" })).toHaveAttribute("href", "/clients/globex");
    expect(screen.getByRole("link", { name: "Initech" })).toHaveAttribute("href", "/clients/initech");
    expect(screen.queryByRole("link", { name: "Umbrella" })).not.toBeInTheDocument();
    expect(screen.getByText("+2 more")).toBeInTheDocument();
  });

  it("respects custom maxPending, default pendingLabel, and hides pending chips when step is done", () => {
    render(
      <SetupChecklist
        title="Onboarding"
        maxPending={2}
        doneLabel="Complete"
        steps={[
          {
            id: "done-with-pending",
            title: "Already finished",
            done: true,
            pending: [{ id: "hidden", name: "Should not show", href: "/hidden" }],
          },
          {
            id: "next",
            title: "Verify domains",
            done: false,
            actionLabel: "Verify",
            pending: [
              { id: "d1", name: "revido.co", href: "/domains/1" },
              { id: "d2", name: "app.revido.co", href: "/domains/2" },
              { id: "d3", name: "docs.revido.co", href: "/domains/3" },
            ],
          },
        ]}
      />,
    );

    expect(screen.getByText("Complete")).toBeInTheDocument();
    expect(screen.queryByText("Should not show")).not.toBeInTheDocument();
    expect(screen.getByText("Remaining")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "revido.co" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "app.revido.co" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "docs.revido.co" })).not.toBeInTheDocument();
    expect(screen.getByText("+1 more")).toBeInTheDocument();
  });

  it("invokes onAction when a button step is pressed", () => {
    const onAction = vi.fn();
    render(
      <SetupChecklist
        title="Quick setup"
        steps={[
          {
            id: "invite",
            title: "Invite teammates",
            done: false,
            actionLabel: "Send invites",
            onAction,
          },
        ]}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Send invites" }));
    expect(onAction).toHaveBeenCalledTimes(1);
  });

  it("forwards collapsible controls, persistence, and labels to CollapsibleCard", () => {
    const onExpandedChange = vi.fn();
    render(
      <SetupChecklist
        title="Setup"
        steps={SAMPLE_STEPS}
        defaultExpanded={false}
        onExpandedChange={onExpandedChange}
        persistenceKey="billing-setup"
        expandLabel="Open checklist"
        collapseLabel="Close checklist"
      />,
    );

    expect(screen.queryByText("Connect bank feed")).not.toBeInTheDocument();
    const toggle = screen.getByRole("button", { name: "Open checklist" });
    fireEvent.click(toggle);

    expect(onExpandedChange).toHaveBeenCalledWith(true);
    expect(screen.getByText("Connect bank feed")).toBeInTheDocument();
    expect(window.localStorage.getItem("kit:card:billing-setup")).toBe("true");
    expect(screen.getByRole("button", { name: "Close checklist" })).toBeInTheDocument();
  });

  it("puts the action under the text on phones and beside it from sm", () => {
    const { container } = render(<SetupChecklist title="Billing setup" steps={SAMPLE_STEPS} />);
    const [done, next] = Array.from(container.querySelectorAll('[data-slot="setup-checklist-step"]'));
    expect(next).toHaveClass("flex-col", "sm:flex-row");
    // A finished step only has its small badge, which fits beside the text at every width.
    expect(done).not.toHaveClass("flex-col");
  });
});
