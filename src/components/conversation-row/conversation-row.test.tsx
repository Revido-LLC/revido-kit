// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { I18nProvider } from "react-aria-components";
import { afterEach, describe, expect, it, vi } from "vitest";
import { KitProvider } from "../../providers/kit-provider";
import { Avatar } from "../avatar/avatar";
import { Badge } from "../badge/badge";
import { Button } from "../button/button";
import { ListView } from "../list-view/list-view";
import { Skeleton } from "../skeleton/skeleton";
import { ConversationRow, type ConversationRowProps } from "./conversation-row";

afterEach(cleanup);

const slot = (row: HTMLElement, name: string) => row.querySelector<HTMLElement>(`[data-slot="conversation-row-${name}"]`);
const one = (props: Partial<ConversationRowProps> = {}) => {
  render(<ListView aria-label="Conversations"><ConversationRow id="a" title="Hanna Vos" {...props} /></ListView>);
  return screen.getByRole("row");
};

describe("ConversationRow", () => {
  it("names the row with everything it shows", () => {
    const row = one({ time: "10:32", preview: "Is my bike ready?", labels: <Badge size="sm">Workshop</Badge>, reply: { text: "Reply ready", value: "€ 84.50" }, owner: <Avatar size="sm" name="Milan Peters" />, isUnread: true });
    const name = row.getAttribute("aria-labelledby")!.split(" ").map((id) => document.getElementById(id)!).map((el) => el === row ? row.getAttribute("aria-label") : el.textContent).join(" ");
    for (const part of ["Hanna Vos", "Unread", "Is my bike ready?", "Workshop", "Reply ready", "€ 84.50", "10:32"]) expect(name).toContain(part);
    expect(row).toHaveAccessibleName(/Milan Peters/);
  });

  it("says unread and waiting in words as well as weight", () => {
    render(
      <ListView aria-label="Conversations">
        <ConversationRow id="a" title="Unread one" preview="Hello" isUnread />
        <ConversationRow id="b" title="Waiting one" preview="Hello" isWaiting />
        <ConversationRow id="c" title="Read one" preview="Hello" />
      </ListView>,
    );
    const [unread, waiting, read] = screen.getAllByRole("row") as [HTMLElement, HTMLElement, HTMLElement];
    expect(within(unread).getByText("Unread")).toHaveClass("sr-only");
    expect(slot(unread, "title")).toHaveClass("font-semibold");
    expect(within(unread).getByText("Hello")).toHaveClass("text-foreground");
    expect(within(waiting).getByText("Waiting for a reply")).toHaveClass("sr-only");
    expect(slot(waiting, "title")).toHaveClass("font-semibold");
    expect(within(waiting).getByText("Hello")).toHaveClass("text-foreground-secondary");
    expect(slot(read, "title")).toHaveClass("font-medium");
    expect(within(read).queryByText("Unread")).toBeNull();
  });

  it("says so when there is no subject, in the app's language", () => {
    render(<KitProvider motion={false} messages={{ "No subject": "Geen onderwerp", "Unread": "Ongelezen" }}><ListView aria-label="Gesprekken"><ConversationRow id="a" title="Hanna Vos" preview="" isUnread /></ListView></KitProvider>);
    expect(screen.getByText("Geen onderwerp")).toBeInTheDocument();
    expect(screen.getByText("Ongelezen")).toBeInTheDocument();
  });

  it("draws nothing for parts it was not given", () => {
    const row = one({ preview: "Hello" });
    for (const name of ["leading", "labels", "reply", "value", "time", "actions"]) expect(slot(row, name), name).toBeNull();
  });

  it("puts the owner on the last line, and an owner alone adds no line", () => {
    const owner = <Avatar size="sm" name="Milan Peters" />;
    const view = render(<ListView aria-label="Conversations"><ConversationRow id="a" title="Sam Reyes" preview="Thanks!" labels={<Badge size="sm">Parts</Badge>} owner={owner} /></ListView>);
    const row = () => screen.getByRole("row");
    expect(slot(row(), "reply")).toBeNull();
    expect(slot(row(), "preview")).toContainElement(slot(row(), "owner"));
    expect(slot(row(), "labels")!.compareDocumentPosition(slot(row(), "owner")!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    for (const reply of [{ text: "You: ok" }, { text: "", value: "€ 84.50" }]) {
      view.rerender(<ListView aria-label="Conversations"><ConversationRow id="a" title="Sam Reyes" preview="Thanks!" reply={reply} owner={owner} /></ListView>);
      expect(slot(row(), "reply")).toContainElement(slot(row(), "owner"));
      expect(screen.getAllByRole("img", { name: "Milan Peters" })).toHaveLength(1);
    }
    view.rerender(<ListView aria-label="Conversations"><ConversationRow id="a" title="Sam Reyes" preview="Thanks!" reply={{ text: "" }} owner={owner} /></ListView>);
    expect(slot(row(), "reply")).toBeNull();
  });

  it("truncates long text and never the amount, and keeps 40% of the row for the title", () => {
    const long = "Donaudampfschifffahrtselektrizitätenhauptbetriebswerkbauunterbeamtengesellschaft";
    const row = one({ title: long, preview: `${long} ${long}`, time: "Yesterday", reply: { text: long, value: "€ 1,284.50" } });
    for (const element of within(row).getAllByText(new RegExp(long))) expect(element).toHaveClass("min-w-0", "truncate");
    expect(slot(row, "value")).toHaveClass("shrink-0", "whitespace-nowrap", "tabular-nums");
    expect(slot(row, "time")).toHaveClass("min-w-0", "tabular-nums");
    expect(slot(row, "title")!.parentElement).toHaveClass("grid-cols-[minmax(40%,1fr)_auto_auto]");
  });

  it("shows two preview lines when comfortable", () => {
    one({ preview: "A long message", density: "comfortable" });
    expect(screen.getByText("A long message")).toHaveClass("line-clamp-2");
  });

  it("reads mixed languages in their own direction and lays out by reading order", () => {
    render(<I18nProvider locale="ar"><ListView aria-label="المحادثات"><ConversationRow id="a" title="Hanna Vos" preview="دراجتي جاهزة؟" time="10:32" /></ListView></I18nProvider>);
    expect(screen.getByText("Hanna Vos")).toHaveAttribute("dir", "auto");
    expect(screen.getByText("دراجتي جاهزة؟")).toHaveAttribute("dir", "auto");
    expect(screen.getByRole("row").innerHTML).not.toMatch(/(?:^|[\s"])(?:pl|pr|ml|mr|left|right|text-left|text-right)-/);
  });

  it("keeps actions available to assistive technology and separate from the row", () => {
    const onPress = vi.fn();
    const onSelectionChange = vi.fn();
    render(
      <ListView aria-label="Conversations" onSelectionChange={onSelectionChange}>
        <ConversationRow id="a" title="Hanna Vos" preview="Hello" time="10:32" actions={<Button size="icon-sm" aria-label="Archive" onPress={onPress} />} />
      </ListView>,
    );
    const archive = screen.getByRole("button", { name: "Archive" });
    expect(archive.closest("[aria-hidden], [hidden], [inert]")).toBeNull();
    fireEvent.click(archive);
    expect(onPress).toHaveBeenCalledOnce();
    expect(onSelectionChange).not.toHaveBeenCalled();
    fireEvent.click(screen.getByText("Hanna Vos"));
    expect(onSelectionChange).toHaveBeenCalledOnce();
  });

  it("keeps a notice and its button in view, and names the row with the text only", () => {
    const undo = vi.fn();
    const onSelectionChange = vi.fn();
    render(
      <ListView aria-label="Conversations" onSelectionChange={onSelectionChange}>
        <ConversationRow id="a" title="Hanna Vos" preview="Hello" reply={{ text: "Your bike is ready" }} actions={<Button aria-label="Archive" />}
          notice={{ text: "Price needed", tone: "warning", action: <Button onPress={undo}>Undo</Button> }} />
      </ListView>,
    );
    const row = screen.getByRole("row");
    expect(slot(row, "reply")).toHaveTextContent("Your bike is ready");
    expect(slot(row, "notice")).toHaveTextContent(/^Price needed$/);
    expect(slot(row, "notice")!.className).toContain("text-warning");
    expect(slot(row, "notice")!.className).not.toContain("text-foreground-tertiary");
    const names = row.getAttribute("aria-labelledby")!.split(" ").map((id) => document.getElementById(id)!);
    expect(names.some((part) => part !== row && part.textContent!.includes("Price needed"))).toBe(true);
    expect(names.some((part) => part !== row && part.textContent!.includes("Undo"))).toBe(false);
    expect(slot(row, "notice-action")!.className).not.toContain("row-actions-idle");
    fireEvent.click(screen.getByRole("button", { name: "Undo" }));
    expect(undo).toHaveBeenCalledOnce();
    expect(onSelectionChange).not.toHaveBeenCalled();
  });

  it("moves with the arrow keys: rows up and down, actions along the row", () => {
    render(
      <ListView aria-label="Conversations">
        <ConversationRow id="a" title="Hanna Vos" actions={<Button aria-label="Archive Hanna" />} />
        <ConversationRow id="b" title="Tom Okafor" />
      </ListView>,
    );
    const [first, second] = screen.getAllByRole("row") as [HTMLElement, HTMLElement];
    const press = (key: string) => { fireEvent.keyDown(document.activeElement!, { key }); fireEvent.keyUp(document.activeElement!, { key }); };
    act(() => first.focus());
    press("ArrowRight");
    expect(screen.getByRole("button", { name: "Archive Hanna" })).toHaveFocus();
    press("ArrowDown");
    expect(second).toHaveFocus();
    press("Enter");
    expect(second).toHaveAttribute("aria-selected", "true");
  });

  it("shows a check only where several rows can be chosen", () => {
    const view = render(<ListView aria-label="Conversations" selectedKeys={["a"]}><ConversationRow id="a" title="Hanna Vos" /></ListView>);
    expect(view.container.querySelector('[data-slot="option-selection"]')).toBeNull();
    view.rerender(<ListView aria-label="Conversations" selectionMode="multiple" selectedKeys={["a"]}><ConversationRow id="a" title="Hanna Vos" /></ListView>);
    expect(view.container.querySelector('[data-slot="option-selection"]')).toHaveAttribute("data-mode", "multiple");
  });

  it("has a loading placeholder with the row's own measurements", () => {
    const row = one({ leading: <Avatar size="xl" name="Hanna Vos" /> });
    const { container } = render(<Skeleton variant="conversations" rows={2} />);
    const rows = container.querySelectorAll('[data-slot="skeleton-row"]');
    expect(rows).toHaveLength(2);
    for (const name of ["gap-3", "p-3", "rounded-[calc(var(--radius-card)*1.5)]"]) {
      expect(row).toHaveClass(name);
      expect(rows[0]).toHaveClass(name);
    }
  });
});
