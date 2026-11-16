// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { RecordDrawerShowcase, meta, examples } from "./record-drawer.examples";

afterEach(cleanup);

describe("RecordDrawerShowcase", () => {
  it("demonstrates a working root visibility toggle beside the inherited static badge", () => {
    render(examples.find((example) => example.name === "Comment visibility")!.render());
    const toggle = screen.getByRole("button", { name: "Internal" });
    const inherited = document.querySelector('[data-slot="comment-visibility-badge"][title]');
    expect(inherited).toHaveClass("bg-warning-subtle", "h-(--size-step-5)");
    fireEvent.click(toggle);
    expect(screen.getByRole("button", { name: "Shared" })).toHaveAttribute("aria-pressed", "false");
    expect(inherited).toHaveTextContent("Internal");
    fireEvent.click(screen.getByRole("button", { name: "Shared" }));
    expect(screen.getByRole("button", { name: "Internal" })).toHaveClass("bg-warning-subtle");
  });
  it("opens a complete non-modal record with editable title, property chips and comments after the description", async () => {
    render(<RecordDrawerShowcase />);
    fireEvent.click(screen.getByRole("button", { name: "Open details" }));
    const dialog = await screen.findByRole("dialog");
    expect(dialog).not.toHaveAttribute("aria-modal", "true");
    const title = within(dialog).getByRole("button", { name: "Edit record title" });
    expect(title).toHaveTextContent("Review client portal permissions and the onboarding experience");
    expect(title).toHaveClass("line-clamp-none", "max-w-xl");
    expect(within(dialog).getByText("ACME-42")).toBeVisible();
    expect(within(dialog).getByText("1 of 3")).toBeVisible();
    expect(within(dialog).getByRole("navigation", { name: "Breadcrumbs" })).toHaveTextContent("AcmeClient portalACME-42");
    expect(within(dialog).getByRole("button", { name: /Status:/ })).toBeVisible();
    expect(within(dialog).getByRole("button", { name: /Assignee:/ }).querySelector('[data-slot="avatar"]')).not.toBeNull();
    expect(within(dialog).getByRole("progressbar", { name: "Progress" })).toHaveAttribute("aria-valuenow", "67");
    const comments = within(dialog).getByRole("region", { name: "Record activity" });
    const description = within(dialog).getByRole("heading", { name: "Description" });
    expect(description.compareDocumentPosition(comments) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(within(dialog).getAllByRole("button", { name: "Add bug" }).length).toBeGreaterThan(0);
    expect(within(dialog).getByRole("complementary", { name: "Record properties" }).querySelectorAll('[data-slot="property-grid"]')).toHaveLength(3);
  });

  it("lets status changes and j/k navigation operate on real fixture records", async () => {
    render(<RecordDrawerShowcase />);
    fireEvent.click(screen.getByRole("button", { name: "Open details" }));
    fireEvent.click(screen.getByRole("button", { name: "Status: In progress" }));
    fireEvent.click(await screen.findByRole("option", { name: "Done" }));
    expect(screen.getByRole("button", { name: "Status: Done" })).toBeInTheDocument();
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "j" });
    await waitFor(() => expect(screen.getByText("2 of 3")).toBeInTheDocument());
    expect(screen.getByRole("button", { name: "Edit record title" })).toHaveTextContent("Design the invitation and first-login flow");
  });

  it("offers a create footer whose primary waits for a title", async () => {
    render(<RecordDrawerShowcase mode="create" size="sm" />);
    fireEvent.click(screen.getByRole("button", { name: "Open details" }));
    const title = screen.getByRole("textbox", { name: "Record title" });
    await waitFor(() => expect(title).toHaveFocus());
    const create = screen.getByRole("button", { name: "Create feature" });
    expect(create).toHaveAttribute("aria-disabled", "true");
    fireEvent.change(title, { target: { value: "Improve first login" } });
    expect(create).not.toHaveAttribute("aria-disabled", "true");
    fireEvent.click(create);
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(screen.getByRole("status")).toHaveTextContent("Created Improve first login");
  });

  it("keeps create properties and child drafts separate from existing fixture records", async () => {
    const { rerender } = render(<RecordDrawerShowcase mode="create" />);
    fireEvent.click(screen.getByRole("button", { name: "Open details" }));
    fireEvent.click(screen.getByRole("button", { name: "Status: Not started" }));
    fireEvent.click(await screen.findByRole("option", { name: "Done" }));
    expect(screen.getByRole("button", { name: "Status: Done" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Add task" }));
    expect(screen.getByText("Confirm the launch checklist")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    rerender(<RecordDrawerShowcase mode="view" />);
    fireEvent.click(screen.getByRole("button", { name: "Open details" }));
    expect(screen.getByRole("button", { name: "Status: In progress" })).toBeInTheDocument();
    expect(screen.queryByText("Confirm the launch checklist")).toBeNull();
  });

  it("client mode hides internal comments and mutation actions, and explains disabled properties", () => {
    render(<RecordDrawerShowcase readOnly />);
    fireEvent.click(screen.getByRole("button", { name: "Open details" }));
    expect(screen.queryByText("Internal")).toBeNull();
    expect(screen.queryByRole("button", { name: "Add task" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Add bug" })).toBeNull();
    const status = screen.getByRole("button", { name: /Status:/ });
    expect(status).toHaveAttribute("aria-disabled", "true");
    expect(status).toHaveAccessibleDescription("Only the project team can change properties");
    expect(screen.getByRole("navigation", { name: "Breadcrumbs" })).toContainElement(screen.getByRole("button", { name: "Copy link" }));
    expect(screen.getByRole("button", { name: "Copy ID" })).toBeVisible();
    expect(screen.queryByRole("button", { name: "More actions" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Delete" })).toBeNull();
    expect(screen.queryByRole("menuitem", { name: "Delete" })).toBeNull();
  });

  it("declares controls for record sizes, both modes and optional content", () => {
    expect(meta.controls!.size.options).toEqual(["record", "md", "sm"]);
    expect(meta.controls!.mode.options).toEqual(["view", "create"]);
    expect(Object.keys(meta.controls!)).toEqual(["size", "mode", "withRail", "withComments", "readOnly"]);
    expect(meta.status).toBe("stable");
  });

  it("copies actual RecordDrawer slots instead of showcase-only control props", () => {
    expect(meta.playgroundCode).toBeDefined();
    const code = meta.playgroundCode!({ size: "sm", mode: "create", withRail: true, withComments: true, readOnly: false });
    expect(code).toContain('size="sm"');
    expect(code).toContain('mode="create"');
    expect(code).toContain("comments={");
    expect(code).toContain("rail={");
    expect(code).toContain("RecordFooter");
    expect(code).not.toContain("withRail=");
    expect(code).not.toContain("withComments=");
  });
});

describe("record-drawer overview preview", () => {
  it("shows one compact interaction", () => {
    render(meta.preview!());
    expect(screen.getAllByRole("button")).toHaveLength(1);
    fireEvent.click(screen.getByRole("button", { name: "Open record" }));
    expect(screen.getByRole("dialog", { name: "Review permissions" })).not.toHaveAttribute("aria-modal", "true");
    expect(screen.getByText("Check client access before launch.")).toBeInTheDocument();
  });
});
