// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { Fragment, useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { EditableTitle } from "../editable-title/editable-title";
import { Breadcrumbs } from "../breadcrumbs/breadcrumbs";
import { Link } from "../link/link";
import { toast, Toaster } from "../toast/toast";
import { RecordDrawer, RecordPropertyBarEnd } from "./record-drawer";
import { RecordSection } from "./record-section";
import { EditorComposer } from "../../editor/composer";

const originalClipboard = Object.getOwnPropertyDescriptor(navigator, "clipboard");
afterEach(() => {
  act(() => toast.dismiss());
  cleanup();
  vi.unstubAllGlobals();
  if (originalClipboard) Object.defineProperty(navigator, "clipboard", originalClipboard);
  else Reflect.deleteProperty(navigator, "clipboard");
});
const press = (el: HTMLElement) => {
  fireEvent.pointerDown(el, { pointerType: "mouse", button: 0, pointerId: 1 });
  fireEvent.pointerUp(el, { pointerType: "mouse", button: 0, pointerId: 1 });
  fireEvent.click(el);
};
// jsdom has no layout engine; check cumulative Kit insets instead of inventing pixel measurements.
function horizontalInsets(element: Element, boundary: Element) {
  const inset = { left: 0, right: 0 };
  for (let node: Element | null = element; node; node = node.parentElement) {
    for (const token of node.classList) {
      const match = token.match(/^(-?)(p|px|pl|pr|m|mx|ml|mr)-(\d+(?:\.\d+)?)$/);
      if (!match) continue;
      const amount = Number(match[3]) * (match[1] ? -1 : 1);
      if (["p", "px", "pl", "m", "mx", "ml"].includes(match[2]!)) inset.left += amount;
      if (["p", "px", "pr", "m", "mx", "mr"].includes(match[2]!)) inset.right += amount;
    }
    if (node === boundary) break;
  }
  return inset;
}

describe("RecordDrawer", () => {
  it("infers section placement after wrappers, fragments and plain children", () => {
    function Wrapped({ title }: { title: string }) { return <RecordSection title={title}>Body</RecordSection>; }
    const rail = [<RecordSection key="direct" title="Direct">Body</RecordSection>, <Wrapped key="wrapped" title="Wrapped" />, <Fragment key="fragment"><RecordSection title="Fragment">Body</RecordSection></Fragment>, <p key="plain">Plain</p>, <RecordSection key="last" title="Last"><RecordSection title="Nested">Body</RecordSection></RecordSection>];
    const { container } = render(<RecordDrawer embedded isOpen onOpenChange={vi.fn()} recordType="feature" title="Feature" rail={rail}><Wrapped title="Main wrapped" /></RecordDrawer>);
    const railRoot = container.querySelector('[data-slot="record-rail"]')!;
    expect(railRoot.querySelectorAll(':scope > [data-slot="record-section"]')).toHaveLength(4);
    expect(Array.from(railRoot.querySelectorAll('[data-slot="record-section"]')).map((item) => item.getAttribute("data-placement"))).toEqual(["rail", "rail", "rail", "rail", "rail"]);
    expect(container.querySelector('[data-slot="record-main-content"] > [data-slot="record-section"]')).toHaveAttribute("data-placement", "main");
    expect(railRoot.querySelector('[data-slot="record-section"] [data-slot="record-section"]')).toBeInTheDocument();
  });
  it("owns the raised record surface so resting inputs are only one sunken step below it", () => {
    const { container } = render(<RecordDrawer isOpen onOpenChange={vi.fn()} recordType="module" title="Onboarding">Description</RecordDrawer>);
    expect(document.querySelector('[data-slot="record-drawer"]')).toHaveClass("bg-background-dialog");
    expect(container).not.toHaveTextContent("No activity yet");
  });
  it.each([{ metaKey: true }, { ctrlKey: true }])("submits a compact comment with modified Enter %j without expanding the drawer", (modifier) => {
    const onSubmit = vi.fn();
    render(<RecordDrawer isOpen onOpenChange={vi.fn()} recordType="module" title="Onboarding" comments={<EditorComposer size="compact" aria-label="Comment" defaultMarkdown="Ready for review" onSubmit={onSubmit} />}>Description</RecordDrawer>);
    const editor = screen.getByRole("textbox", { name: "Comment" });
    act(() => editor.focus());
    fireEvent.keyDown(editor, { key: "Enter", ...modifier });
    expect(onSubmit).toHaveBeenCalledOnce();
    expect(screen.getByRole("button", { name: "Expand" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Collapse" })).toBeNull();
  });

  it("prevents duplicate clipboard writes and describes the pending copy while remaining focusable", async () => {
    let finishCopy!: () => void;
    const writeText = vi.fn(() => new Promise<void>((resolve) => { finishCopy = resolve; }));
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
    render(<><RecordDrawer isOpen onOpenChange={vi.fn()} recordType="module" title="Onboarding" recordId={{ label: "ACME-APP-M8", copyValue: "/dash/projects/ACME-APP/issues?module=ACME-APP-M8" }}>Description</RecordDrawer><Toaster /></>);
    const copy = screen.getByRole("button", { name: "Copy link" });
    press(copy);
    expect(copy).toHaveAttribute("aria-disabled", "true");
    expect(copy).toHaveAccessibleDescription("Copying link…");
    expect(copy).not.toBeDisabled();
    act(() => copy.focus());
    expect(copy).toHaveFocus();
    press(copy);
    fireEvent.keyDown(copy, { key: "Enter" });
    fireEvent.keyUp(copy, { key: "Enter" });
    expect(writeText).toHaveBeenCalledOnce();
    await act(async () => { finishCopy(); });
    expect(await screen.findByText("Link to ACME-APP-M8 copied")).toBeInTheDocument();
    expect(copy).not.toHaveAttribute("aria-disabled", "true");
    expect(copy).not.toHaveAccessibleDescription("Copying link…");
  });

  it("copies the display-ID link from the inline breadcrumb affordance and announces success", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
    const url = "http://localhost:3000/dash/projects/ACME-APP/issues?module=ACME-APP-M8";
    render(<>
      <RecordDrawer isOpen onOpenChange={vi.fn()} recordType="module" title="Onboarding" breadcrumb={<Breadcrumbs items={[{ label: "Acme" }, { label: "Client portal" }, { label: "ACME-APP-M8" }]} />} recordId={{ label: "ACME-APP-M8", copyValue: url }} actions={[{ id: "open", label: "Open full page", icon: <span />, onAction: vi.fn() }]}>Description</RecordDrawer>
      <Toaster />
    </>);
    const crumbs = screen.getByRole("navigation", { name: "Breadcrumbs" });
    const copy = screen.getByRole("button", { name: "Copy link" });
    expect(screen.getAllByText("ACME-APP-M8")).toHaveLength(1);
    expect(crumbs).toHaveTextContent("AcmeClient portalACME-APP-M8");
    expect(crumbs).toContainElement(copy);
    const currentCrumb = screen.getByText("ACME-APP-M8").closest("li")!;
    expect(currentCrumb).toContainElement(copy);
    expect(screen.getByText("ACME-APP-M8").compareDocumentPosition(copy) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(copy).toHaveClass("size-(--size-step-6)");
    expect(copy.querySelector("svg.lucide-copy")).toBeInTheDocument();
    press(copy);
    await waitFor(() => expect(writeText).toHaveBeenCalledExactlyOnceWith(url));
    const message = await screen.findByText("Link to ACME-APP-M8 copied");
    expect(message.closest('[aria-live="polite"]')).toBeInTheDocument();
    expect(message.closest('[data-type="success"]')).toBeInTheDocument();
  });

  it("keeps the copy affordance keyboard accessible without expanding the drawer", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
    const url = "http://localhost:3000/dash/projects/ACME-APP/issues?task=ACME-APP-T7";
    render(<RecordDrawer isOpen onOpenChange={vi.fn()} recordType="task" title="Draft" breadcrumb={<Breadcrumbs items={[{ label: "Acme" }, { label: "ACME-APP-T7" }]} />} recordId={{ label: "ACME-APP-T7", copyValue: url }}>Description</RecordDrawer>);
    const copy = screen.getByRole("button", { name: "Copy link" });
    act(() => copy.focus());
    expect(copy).toHaveFocus();
    fireEvent.keyDown(copy, { key: "Enter" });
    fireEvent.keyUp(copy, { key: "Enter" });
    await waitFor(() => expect(writeText).toHaveBeenCalledExactlyOnceWith(url));
    expect(screen.getByRole("button", { name: "Expand" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Collapse" })).toBeNull();
  });

  it("announces a failed copy without showing a success toast", async () => {
    const writeText = vi.fn().mockRejectedValue(new Error("Clipboard permission denied"));
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
    render(<>
      <RecordDrawer isOpen onOpenChange={vi.fn()} recordType="bug" title="Crash" breadcrumb={<Breadcrumbs items={[{ label: "Acme" }, { label: "ACME-APP-B3" }]} />} recordId={{ label: "ACME-APP-B3", copyValue: "/dash/projects/ACME-APP/issues?bug=ACME-APP-B3" }}>Description</RecordDrawer>
      <Toaster />
    </>);
    press(screen.getByRole("button", { name: "Copy link" }));
    const message = await screen.findByText("Couldn't copy link");
    expect(message.closest('[aria-live="polite"]')).toBeInTheDocument();
    expect(message.closest('[data-type="error"]')).toBeInTheDocument();
    expect(screen.queryByText("Link to ACME-APP-B3 copied")).toBeNull();
  });

  it("handles an unavailable clipboard with the same error feedback", async () => {
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: undefined });
    render(<><RecordDrawer isOpen onOpenChange={vi.fn()} recordType="task" title="Draft" recordId={{ label: "ACME-APP-T7", copyValue: "/dash/projects/ACME-APP/issues?task=ACME-APP-T7" }}>Description</RecordDrawer><Toaster /></>);
    press(screen.getByRole("button", { name: "Copy link" }));
    expect(await screen.findByText("Couldn't copy link")).toBeInTheDocument();
    expect(screen.queryByText("Link to ACME-APP-T7 copied")).toBeNull();
  });

  it("omits the copy affordance without a record identity", () => {
    render(<RecordDrawer isOpen onOpenChange={vi.fn()} recordType="task" title="Draft">Description</RecordDrawer>);
    expect(screen.queryByRole("button", { name: "Copy link" })).toBeNull();
  });

  it("renders a supplied record ID once and resolves a relative copy URL at activation", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
    const path = "/dash/projects/ACME-APP/issues?feature=ACME-APP-13";
    render(<RecordDrawer isOpen onOpenChange={vi.fn()} recordType="feature" title="Notifications" recordId={{ label: "ACME-APP-13", copyValue: path }}>Description</RecordDrawer>);
    expect(screen.getAllByText("ACME-APP-13")).toHaveLength(1);
    press(screen.getByRole("button", { name: "Copy link" }));
    await waitFor(() => expect(writeText).toHaveBeenCalledExactlyOnceWith(new URL(path, window.location.href).href));
  });

  it("gives header, property bar, description, section content and comments one main gutter", () => {
    render(<RecordDrawer isOpen onOpenChange={vi.fn()} recordType="module" title="Onboarding" breadcrumb={<Breadcrumbs items={[{ label: "Acme" }, { label: "ACME-APP-M8" }]} />} propertyBar={<span>Status</span>} comments={<p>Comment composer</p>}>
      <p>Description</p>
      <RecordSection title="Features" count={1}><p>Feature list</p></RecordSection>
      <RecordSection title="Files" count={0} defaultExpanded><div /></RecordSection>
    </RecordDrawer>);
    const main = screen.getByRole("dialog").querySelector('[data-slot="record-main"]')!;
    const header = screen.getByRole("dialog").querySelector('[data-slot="record-header"]')!;
    const content = main.querySelector('[data-slot="record-main-content"]')!;
    expect(screen.getByText("Description").parentElement).toBe(content);
    expect(content.querySelectorAll(':scope > [data-slot="record-section"]')).toHaveLength(2);
    expect(screen.getByRole("button", { name: /^Features\s*1 items$/ }).closest('[data-slot="record-section"]')?.parentElement).toBe(content);
    for (const slot of ["record-header-title", "record-property-bar", "record-comments"]) expect(screen.getByRole("dialog").querySelector(`[data-slot="${slot}"]`), slot).toHaveClass("px-(--record-gutter)");
    // The text of the first crumb, not its hover box, stands on the gutter.
    expect(header.querySelector('[data-slot="record-header-toolbar"]')).toHaveClass("ps-[calc(var(--record-gutter)-var(--size-step-1-5))]");
    expect(screen.getByText("Feature list").compareDocumentPosition(screen.getByText("Comment composer")) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("bounds the header title to the main column only when a desktop rail is present", () => {
    const breadcrumb = <Breadcrumbs items={[{ label: "Acme" }, { label: "ACME-42" }]} />;
    const { rerender } = render(<RecordDrawer isOpen onOpenChange={vi.fn()} recordType="module" title="Onboarding" breadcrumb={breadcrumb} rail={<p>Tracking</p>}>Description</RecordDrawer>);
    const header = screen.getByRole("dialog").querySelector('[data-slot="record-header"]')!;
    const title = screen.getByRole("heading", { name: "Onboarding" }).closest('[data-slot="record-header-title"]')!;
    expect(header).toHaveClass("@container");
    expect(title).toHaveClass("px-(--record-gutter)", "@[44rem]:w-2/3", "@[66rem]:w-[calc(100%-22rem)]");
    rerender(<RecordDrawer isOpen onOpenChange={vi.fn()} recordType="module" title="Onboarding" breadcrumb={breadcrumb}>Description</RecordDrawer>);
    const fullTitle = screen.getByRole("heading", { name: "Onboarding" }).closest('[data-slot="record-header-title"]')!;
    expect(fullTitle).toHaveClass("px-(--record-gutter)");
    expect(fullTitle).not.toHaveClass("@[44rem]:w-2/3");
  });

  it("places a plain title in the toolbar with Close when there is no breadcrumb or record ID", () => {
    render(<RecordDrawer isOpen onOpenChange={vi.fn()} recordType="module" title="A long onboarding record">Description</RecordDrawer>);
    const header = screen.getByRole("dialog").querySelector('[data-slot="record-header"]')!;
    const heading = screen.getByRole("heading", { name: "A long onboarding record" });
    const toolbar = header.querySelector('[data-slot="record-header-toolbar"]')!;
    expect(toolbar).toContainElement(heading);
    expect(toolbar).toContainElement(screen.getByRole("button", { name: "Close" }));
    expect(toolbar).toHaveClass("py-3");
    expect(heading.parentElement).toHaveClass("min-w-0", "flex-1");
    expect(heading).toHaveClass("text-lg", "font-semibold", "leading-tight", "break-words");
    // The whole title is there to read, without a tooltip that touch and the keyboard never get.
    expect(heading).not.toHaveClass("truncate");
    expect(heading).not.toHaveAttribute("title");
    expect(toolbar).toHaveClass("items-start");
    expect(header.querySelector('[data-slot="record-header-title"]')).toBeNull();
  });

  it("retains the separate title row with a breadcrumb", () => {
    render(<RecordDrawer isOpen onOpenChange={vi.fn()} recordType="module" title="Onboarding" breadcrumb={<Breadcrumbs items={[{ label: "Acme" }, { label: "ACME-42" }]} />}>Description</RecordDrawer>);
    const header = screen.getByRole("dialog").querySelector('[data-slot="record-header"]')!;
    const toolbar = header.querySelector('[data-slot="record-header-toolbar"]')!;
    const heading = screen.getByRole("heading", { name: "Onboarding" });
    expect(toolbar).toContainElement(screen.getByRole("navigation", { name: "Breadcrumbs" }));
    expect(toolbar).not.toContainElement(heading);
    expect(toolbar).toHaveClass("py-2");
    expect(heading.closest('[data-slot="record-header-title"]')).toBeInTheDocument();
    expect(heading).toHaveClass("text-2xl");
  });

  it("renders a supplied icon and name title as given in the compact toolbar", () => {
    render(<RecordDrawer isOpen onOpenChange={vi.fn()} recordType="module" title={<span data-testid="custom-title"><span aria-hidden="true">★</span> Onboarding</span>}>Description</RecordDrawer>);
    const toolbar = screen.getByRole("dialog").querySelector('[data-slot="record-header-toolbar"]')!;
    const title = screen.getByTestId("custom-title");
    expect(toolbar).toContainElement(title);
    expect(title.tagName).toBe("SPAN");
    expect(title).not.toHaveClass("text-lg", "truncate");
    expect(toolbar).toContainElement(screen.getByRole("button", { name: "Close" }));
  });

  it("keeps the separate title row for a record ID without a breadcrumb", () => {
    render(<RecordDrawer isOpen onOpenChange={vi.fn()} recordType="module" title="Onboarding" recordId={{ label: "ACME-42", copyValue: "/records/ACME-42" }}>Description</RecordDrawer>);
    const header = screen.getByRole("dialog").querySelector('[data-slot="record-header"]')!;
    expect(header.querySelector('[data-slot="record-identity"]')).toHaveTextContent("ACME-42");
    expect(screen.getByRole("heading", { name: "Onboarding" }).closest('[data-slot="record-header-title"]')).toBeInTheDocument();
  });

  it("gives plain rail content, section headers, bodies and empty states one rail gutter", () => {
    render(<RecordDrawer isOpen onOpenChange={vi.fn()} recordType="module" title="Onboarding" rail={<>
      <p>Tracking summary</p>
      <RecordSection title="Tracking" placement="rail"><p>QA due</p></RecordSection>
      <RecordSection title="Links" placement="rail" count={0} defaultExpanded><div /></RecordSection>
    </>}>Description</RecordDrawer>);
    const rail = screen.getByRole("complementary", { name: "Record properties" });
    expect(screen.getByText("Tracking summary").parentElement).toBe(rail);
    expect(rail.querySelectorAll(':scope > [data-slot="record-section"]')).toHaveLength(2);
    expect(screen.getByRole("button", { name: "Tracking" }).closest('[data-slot="record-section"]')?.parentElement).toBe(rail);
    expect(screen.getByText("No links yet").closest('[data-slot="record-section"]')?.parentElement).toBe(rail);
  });

  it("aligns banners with the title and property gutter", () => {
    render(<RecordDrawer isOpen onOpenChange={vi.fn()} recordType="feature" title="t" banner={<p role="status">Waiting for QA</p>}>x</RecordDrawer>);
    expect(screen.getByRole("status").parentElement).toHaveAttribute("data-slot", "record-banner");
    expect(screen.getByRole("status").parentElement).toHaveClass("px-(--record-gutter)", "py-3");
  });
  function renderMeasuredHeader(width: number) {
    let resize!: ResizeObserverCallback;
    vi.stubGlobal("ResizeObserver", class {
      constructor(private callback: ResizeObserverCallback) {}
      observe(target: Element) { if (target.parentElement?.getAttribute("data-slot") === "record-drawer") resize = this.callback; }
      unobserve() {}
      disconnect() {}
    });
    render(<RecordDrawer isOpen onOpenChange={vi.fn()} recordType="task" title="t" breadcrumb={<Breadcrumbs items={[{ label: "Acme" }, { label: "Client portal" }, { label: "Onboarding" }]} />} actions={[{ id: "copy", label: "Copy", icon: <span />, onAction: vi.fn() }]} >x</RecordDrawer>);
    act(() => resize([{ contentRect: { width } } as ResizeObserverEntry], {} as ResizeObserver));
  }
  it("keeps one header row at the default drawer's minimum width", () => {
    // clamp(560px, …) minus the drawer's 1px borders.
    renderMeasuredHeader(558);
    expect(screen.getByRole("button", { name: "Copy" })).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Breadcrumbs" }).parentElement).not.toHaveClass("basis-full");
  });
  it("folds the actions into the menu just below the narrow threshold and stays one row", () => {
    renderMeasuredHeader(479);
    expect(screen.queryByRole("button", { name: "Copy" })).toBeNull();
    expect(screen.getByRole("navigation", { name: "Breadcrumbs" }).parentElement).not.toHaveClass("basis-full");
  });
  it("keeps the name in the toolbar of a narrow record while its title renders again", () => {
    let report!: IntersectionObserverCallback;
    const observed = vi.fn();
    vi.stubGlobal("IntersectionObserver", class { constructor(callback: IntersectionObserverCallback) { report = callback; } observe = observed; disconnect() {} });
    let resize!: ResizeObserverCallback;
    vi.stubGlobal("ResizeObserver", class { constructor(private callback: ResizeObserverCallback) {} observe(target: Element) { if (target.parentElement?.getAttribute("data-slot") === "record-drawer") resize = this.callback; } unobserve() {} disconnect() {} });
    const record = (width: string) => <RecordDrawer isOpen onOpenChange={vi.fn()} recordType="task" title={<span>Login page</span>} recordId={{ label: "REQ-1", copyValue: "/1" }}>{width}</RecordDrawer>;
    const { rerender } = render(record("a"));
    act(() => resize([{ contentRect: { width: 390 } } as ResizeObserverEntry], {} as ResizeObserver));
    const times = observed.mock.calls.length;
    act(() => report([{ isIntersecting: false, boundingClientRect: { bottom: -10 }, rootBounds: { top: 0 } } as IntersectionObserverEntry], {} as IntersectionObserver));
    const name = () => document.querySelector('[data-slot="record-toolbar-title"]');
    expect(name()).toHaveTextContent("Login page");
    rerender(record("b"));
    expect(name()).toHaveTextContent("Login page");
    expect(observed).toHaveBeenCalledTimes(times);
  });
  it("moves every record action into the menu at phone width and keeps the breadcrumbs on the same row", () => {
    renderMeasuredHeader(390);
    expect(screen.queryByRole("button", { name: "Copy" })).toBeNull();
    const crumbs = screen.getByRole("navigation", { name: "Breadcrumbs" });
    expect(crumbs.parentElement).not.toHaveClass("basis-full");
    expect(crumbs.parentElement).toHaveClass("min-w-0", "flex-1");
    // Breadcrumb, actions and navigation share one row that never wraps.
    const row = crumbs.parentElement!.parentElement!;
    expect(row).not.toHaveClass("flex-wrap");
    expect(row).toContainElement(screen.getByRole("button", { name: "More actions" }));
    press(screen.getByRole("button", { name: "More actions" }));
    expect(screen.getByRole("menuitem", { name: "Copy" })).toBeInTheDocument();
  });
  it("keeps Enter for breadcrumb actions and links instead of expanding", () => {
    const onAction = vi.fn();
    render(<RecordDrawer isOpen onOpenChange={vi.fn()} recordType="feature" title="t" breadcrumb={<Breadcrumbs items={[{ label: "Acme", onAction }, { label: "Project" }]} />}><Link href="/design">Design</Link></RecordDrawer>);
    const crumb = screen.getByRole("button", { name: "Acme" });
    crumb.focus();
    fireEvent.keyDown(crumb, { key: "Enter" });
    fireEvent.keyUp(crumb, { key: "Enter" });
    expect(onAction).toHaveBeenCalledOnce();
    const link = screen.getByRole("link", { name: "Design" });
    link.focus();
    fireEvent.keyDown(link, { key: "Enter" });
    expect(screen.getByRole("button", { name: "Expand" })).toBeInTheDocument();
  });

  it("expands with modified Enter even from an editable field", () => {
    render(<RecordDrawer isOpen onOpenChange={vi.fn()} recordType="task" title="t"><input aria-label="Description" /></RecordDrawer>);
    const field = screen.getByLabelText("Description");
    field.focus();
    fireEvent.keyDown(field, { key: "Enter", metaKey: true });
    expect(screen.getByRole("button", { name: "Collapse" })).toBeInTheDocument();
  });
  it("is a non-modal peek: page stays reachable, focus moves in, Esc closes and restores focus", async () => {
    function Example() {
      const [open, setOpen] = useState(false);
      return <><button onClick={() => setOpen(true)}>Open card</button><button>Behind</button><RecordDrawer isOpen={open} onOpenChange={setOpen} recordType="feature" title="Push notifications">body</RecordDrawer></>;
    }
    render(<Example />);
    const opener = screen.getByRole("button", { name: "Open card" });
    opener.focus();
    press(opener);
    const drawer = screen.getByRole("dialog", { name: "Push notifications" });
    expect(drawer).not.toHaveAttribute("aria-modal", "true");
    await waitFor(() => expect(drawer.contains(document.activeElement)).toBe(true));
    expect(screen.getByRole("button", { name: "Behind" })).not.toHaveAttribute("aria-hidden");
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    await waitFor(() => expect(opener).toHaveFocus());
  });

  it("keeps record identity in the breadcrumb and status in the properties bar", () => {
    render(<RecordDrawer isOpen onOpenChange={vi.fn()} recordType="bug" title="Crash" breadcrumb={<Breadcrumbs items={[{ label: "Acme" }, { label: "ACME-B1" }]} />} propertyBar={<span>In progress</span>}>x</RecordDrawer>);
    const dialog = screen.getByRole("dialog");
    expect(screen.getAllByText("ACME-B1")).toHaveLength(1);
    expect(screen.getByRole("navigation", { name: "Breadcrumbs" })).toContainElement(screen.getByText("ACME-B1"));
    expect(dialog.querySelector('[data-slot="record-header"]')).not.toHaveTextContent("In progress");
    expect(dialog.querySelector('[data-slot="record-title-accessory"]')).toBeNull();
    expect(dialog.querySelector('[data-slot="record-property-bar"]')).toHaveTextContent("In progress");
  });

  it("shows two actions and moves the rest into ⋯ with Delete last in danger", () => {
    const a = (id: string, tone?: "danger") => ({ id, label: id, icon: <span />, onAction: vi.fn(), tone });
    render(<RecordDrawer isOpen onOpenChange={vi.fn()} recordType="feature" title="t" actions={[a("Delete", "danger"), a("Template"), a("Open full page"), a("Archive")]} >x</RecordDrawer>);
    expect(screen.getByRole("button", { name: "Template" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Open full page" })).toBeInTheDocument();
    press(screen.getByRole("button", { name: "More actions" }));
    const items = screen.getAllByRole("menuitem");
    expect(items.at(-1)).toHaveTextContent("Delete");
    expect(items.at(-1)).toHaveAttribute("data-tone", "danger");
  });
  it("keeps menu-placed actions in ⋯ in their given order, and never promotes others into their place", () => {
    const a = (id: string, placement?: "menu") => ({ id, label: id, icon: <span />, onAction: vi.fn(), placement });
    render(<RecordDrawer isOpen onOpenChange={vi.fn()} recordType="feature" title="t" actions={[a("Convert to bug", "menu"), a("Save as template", "menu"), a("Duplicate", "menu")]} >x</RecordDrawer>);
    expect(screen.queryByRole("button", { name: "Convert to bug" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Save as template" })).not.toBeInTheDocument();
    press(screen.getByRole("button", { name: "More actions" }));
    expect(screen.getAllByRole("menuitem").map((item) => item.textContent)).toEqual(["Convert to bug", "Save as template", "Duplicate"]);
  });

  it("navigates with j/k and the arrow buttons", async () => {
    const nav = { index: 1, total: 4, onPrevious: vi.fn(), onNext: vi.fn() };
    render(<RecordDrawer isOpen onOpenChange={vi.fn()} recordType="task" title="t" navigation={nav}>x</RecordDrawer>);
    expect(screen.getByText("2 of 4")).toBeInTheDocument();
    press(screen.getByRole("button", { name: "Next record" }));
    await waitFor(() => expect(nav.onNext).toHaveBeenCalledOnce());
    fireEvent.keyDown(document.body, { key: "j" });
    await waitFor(() => expect(nav.onNext).toHaveBeenCalledTimes(2));
    fireEvent.keyDown(document.body, { key: "k" });
    await waitFor(() => expect(nav.onPrevious).toHaveBeenCalledOnce());
  });

  it("stacks the rail under the main column on a narrow peek, with comments after the content sections", () => {
    render(<RecordDrawer isOpen onOpenChange={vi.fn()} recordType="feature" title="t" comments={<p>Comments</p>} rail={<p>Rail</p>} propertyBar={<RecordPropertyBarEnd>Progress</RecordPropertyBarEnd>}>Main</RecordDrawer>);
    const body = screen.getByText("Main").closest('[data-slot="record-body"]')!;
    expect(body.className).toMatch(/@container/);
    expect(screen.getByText("Rail").closest('[data-slot="record-rail"]')!.className).toMatch(/@\[44rem\]:/);
    expect(screen.getByText("Main").compareDocumentPosition(screen.getByText("Comments")) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("caps the rail at 22rem on wide drawers while keeping a third at record width", () => {
    render(<RecordDrawer isOpen onOpenChange={vi.fn()} recordType="feature" title="t" rail={<p>Rail</p>}>Main</RecordDrawer>);
    const grid = screen.getByText("Main").closest('[data-slot="record-main"]')!.parentElement!;
    // Fractions, not a rounded percentage: 33.3333% lands the rail 1/64px short of a third.
    expect(grid).toHaveClass("@[44rem]:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]", "@[66rem]:grid-cols-[minmax(0,1fr)_22rem]");
  });

  it("starts the main column with compact properties alongside the independently scrolling rail", () => {
    render(<RecordDrawer isOpen onOpenChange={vi.fn()} recordType="module" title="Onboarding" propertyBar={<><span>Status</span><RecordPropertyBarEnd>Progress</RecordPropertyBarEnd></>} comments={<p>Comments</p>} rail={<p>Tracking</p>}><p>Description</p></RecordDrawer>);
    const dialog = screen.getByRole("dialog");
    const main = dialog.querySelector('[data-slot="record-main"]')!;
    const bar = dialog.querySelector('[data-slot="record-property-bar"]')!;
    const body = dialog.querySelector('[data-slot="record-body"]')!;
    const rail = screen.getByRole("complementary", { name: "Record properties" });
    expect(main.firstElementChild).toBe(bar);
    expect(bar.nextElementSibling).toHaveAttribute("data-slot", "record-main-content");
    expect(main.lastElementChild).toHaveAttribute("data-slot", "record-comments");
    expect(main.parentElement).toBe(rail.parentElement);
    expect(body).toContainElement(bar as HTMLElement);
    expect(bar).toHaveClass("flex-wrap", "items-center", "px-(--record-gutter)");
    // A hairline closes the bar within the main column only; it never spans the rail.
    expect(bar).toHaveClass("border-b", "border-border-subtle");
    expect(main.className).toContain("@[44rem]:overflow-y-auto");
    expect(rail.className).toContain("@[44rem]:overflow-y-auto");
    expect(rail).toHaveClass("bg-background-input-subtle");
    expect(bar.compareDocumentPosition(screen.getByText("Comments")) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(screen.getByText("Description").compareDocumentPosition(screen.getByText("Comments")) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(screen.getByText("Description").compareDocumentPosition(rail) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("omits the property row when the record has no properties", () => {
    render(<RecordDrawer isOpen onOpenChange={vi.fn()} recordType="task" title="Draft">Description</RecordDrawer>);
    expect(screen.getByRole("dialog").querySelector('[data-slot="record-property-bar"]')).toBeNull();
  });

  it("expands with Enter and Escape collapses before closing", async () => {
    const onOpenChange = vi.fn();
    render(<RecordDrawer isOpen onOpenChange={onOpenChange} recordType="feature" title="t">x</RecordDrawer>);
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Enter" });
    expect(screen.getByRole("button", { name: "Collapse" })).toBeInTheDocument();
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    expect(screen.getByRole("button", { name: "Expand" })).toBeInTheDocument();
    expect(onOpenChange).not.toHaveBeenCalled();
    fireEvent.keyDown(screen.getByRole("dialog"), { key: "Escape" });
    await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false));
  });

  it("focuses the title in create mode and doesn't navigate while typing", async () => {
    const nav = { index: 0, total: 2, onPrevious: vi.fn(), onNext: vi.fn() };
    render(<RecordDrawer isOpen onOpenChange={vi.fn()} mode="create" recordType="task" aria-label="New task" title={<EditableTitle mode="input" value="" onChange={vi.fn()} aria-label="Title" />} navigation={nav}>x</RecordDrawer>);
    const title = screen.getByRole("textbox", { name: "Title" });
    await waitFor(() => expect(title).toHaveFocus());
    fireEvent.keyDown(title, { key: "j" });
    expect(nav.onNext).not.toHaveBeenCalled();
  });

  it("hides permission-restricted actions and explains blocked actions without activating them", () => {
    const onAction = vi.fn();
    render(<RecordDrawer isOpen onOpenChange={vi.fn()} recordType="feature" title="t" actions={[
      { id: "delete", label: "Delete", icon: <span />, onAction, isHidden: true },
      { id: "approve", label: "Approve", icon: <span />, onAction, isDisabled: true, disabledReason: "Finish the tasks first" },
    ]}>x</RecordDrawer>);
    expect(screen.queryByRole("button", { name: "Delete" })).toBeNull();
    const blocked = screen.getByRole("button", { name: "Approve" });
    expect(blocked).toHaveAttribute("aria-disabled", "true");
    expect(blocked).toHaveAccessibleDescription("Finish the tasks first");
    press(blocked);
    expect(onAction).not.toHaveBeenCalled();
  });
});

describe("RecordPropertyBarEnd", () => {
  it("keeps progress inline after property chips instead of pushing it to the far edge", () => {
    const { container } = render(<RecordPropertyBarEnd>Progress</RecordPropertyBarEnd>);
    expect(container.firstElementChild).toHaveClass("inline-flex", "items-center");
    expect(container.firstElementChild).toHaveClass("gap-1.5");
  });
});

describe("RecordSection", () => {
  it("uses compact rail groups and keeps independent actions from toggling", () => {
    render(<RecordSection title="Links" placement="rail" actions={<button>Add link</button>}><input aria-label="Link draft" /></RecordSection>);
    const header = screen.getByRole("button", { name: "Links" });
    press(screen.getByRole("button", { name: "Add link" }));
    expect(header).toHaveAttribute("aria-expanded", "true");
    expect(header.closest('[data-slot="disclosure"]')).toHaveAttribute("data-density", "compact");
    press(header);
    expect(screen.getByLabelText("Link draft")).toBeInTheDocument();
  });
});

describe("RecordDrawer embedded", () => {
  afterEach(() => { document.body.style.overflow = ""; });

  it.each([false, true])("keeps content and navigation inside its host without another overlay (expanded=%s)", async (expanded) => {
    const onBack = vi.fn();
    const onOpenChange = vi.fn();
    const { container } = render(
      <RecordDrawer isOpen embedded expanded={expanded} onOpenChange={onOpenChange}
        recordType="feature" onBack={onBack} title="Feature details" footer={<span>Footer detail</span>}>
        <p>Feature description</p>
      </RecordDrawer>,
    );
    expect(container).toContainElement(screen.getByRole("heading", { name: "Feature details" }));
    expect(container).toContainElement(screen.getByText("Feature description"));
    expect(container).toContainElement(screen.getByText("Footer detail"));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(container.querySelector(".fixed")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    await waitFor(() => expect(onBack).toHaveBeenCalledOnce());
    expect(onOpenChange).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false));
  });

  it.each(["view", "create"] as const)("leaves focus, scroll locking and keyboard events to the host in %s mode", (mode) => {
    const onOpenChange = vi.fn();
    const onExpandedChange = vi.fn();
    const navigation = { index: 1, total: 3, onPrevious: vi.fn(), onNext: vi.fn() };
    document.body.style.overflow = "scroll";
    const { rerender, unmount } = render(<button>Host control</button>);
    screen.getByRole("button", { name: "Host control" }).focus();
    rerender(<>
      <button>Host control</button>
      <RecordDrawer isOpen embedded expanded mode={mode} recordType="task" onOpenChange={onOpenChange}
        onExpandedChange={onExpandedChange} navigation={navigation} title={<EditableTitle mode="input" value="Task" onChange={vi.fn()} />}>
        <button>Task control</button>
      </RecordDrawer>
    </>);
    expect(screen.getByRole("button", { name: "Host control" })).toHaveFocus();
    expect(document.body.style.overflow).toBe("scroll");
    for (const key of ["Escape", "ArrowUp", "ArrowDown", "Tab", "Enter", "j", "k"]) {
      expect(fireEvent.keyDown(window, { key })).toBe(true);
      expect(fireEvent.keyDown(screen.getByRole("button", { name: "Task control" }), { key })).toBe(true);
    }
    expect(screen.getByRole("button", { name: "Host control" })).toHaveFocus();
    expect(onOpenChange).not.toHaveBeenCalled();
    expect(onExpandedChange).not.toHaveBeenCalled();
    expect(navigation.onNext).not.toHaveBeenCalled();
    expect(navigation.onPrevious).not.toHaveBeenCalled();
    unmount();
    expect(document.body.style.overflow).toBe("scroll");
  });

  it("renders nothing when the embedded drawer is closed", () => {
    const { container } = render(
      <RecordDrawer isOpen={false} embedded onOpenChange={vi.fn()} recordType="task" title="Task"><p>Task detail</p></RecordDrawer>,
    );
    expect(container).toBeEmptyDOMElement();
  });
});

describe("RecordDrawer content grouping", () => {
  it("keeps sibling keys unique when content mixes fragments and plain children", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    render(
      <RecordDrawer isOpen onOpenChange={() => {}} recordType="feature" title="Saved cards" rail={<><p>Status</p><p>Owner</p></>}>
        <p>Description</p>
        <>
          <p>Estimate</p>
          <p>Notes</p>
        </>
        {[<p key="a">One</p>, <p key="b">Two</p>]}
      </RecordDrawer>,
    );
    const duplicateKeys = error.mock.calls.filter((call) => String(call[0]).includes("same key"));
    error.mockRestore();
    expect(duplicateKeys).toEqual([]);
    for (const text of ["Description", "Estimate", "Notes", "One", "Two", "Status", "Owner"]) expect(screen.getByText(text)).toBeInTheDocument();
  });
});
