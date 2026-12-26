// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { KitProvider } from "../../providers/kit-provider";
import { EmailMessage, type EmailMessageProps } from "./email-message";
import { EmailThread } from "./email-thread";

afterEach(() => { cleanup(); window.getSelection()?.removeAllRanges(); });

const me = { name: "Support", email: "support@kit.example", isMe: true };
const lisa = { name: "Lisa", email: "lisa@kit.example" };
const tom = { name: "Tom", email: "tom@kit.example" };
const slot = (name: string, root: ParentNode = document) => root.querySelector<HTMLElement>(`[data-slot="${name}"]`);
const email = (props: Partial<EmailMessageProps> = {}) => <EmailMessage sender="Mark" email="mark@kit.example" time="09:12" text="Hello" {...props} />;
const press = (element: HTMLElement, key: string) => { fireEvent.keyDown(element, { key }); fireEvent.keyUp(element, { key }); };
const summary = () => slot("email-recipients")?.textContent;

describe("EmailMessage", () => {
  it("is a named article that passes ref, id, tabIndex and data attributes through", () => {
    const ref = vi.fn();
    render(email({ ref, id: "m1", tabIndex: -1, "data-message": "1", dateTime: "2026-10-21T09:12Z" } as Partial<EmailMessageProps>));
    const article = screen.getByRole("article", { name: "Email from Mark, 09:12" });
    expect(ref).toHaveBeenCalledWith(article);
    expect(article.id).toBe("m1");
    expect(article.dataset.message).toBe("1");
    article.focus();
    expect(document.activeElement).toBe(article);
    expect(screen.getByText("09:12").getAttribute("datetime")).toBe("2026-10-21T09:12Z");
  });

  it("keeps line breaks, makes paragraphs of blank lines and links only http(s)", () => {
    render(email({ text: "Hi,\r\n\r\nLine one\nline two https://kit.example/a. javascript:alert(1)" }));
    const paragraphs = slot("email-body")!.querySelectorAll("p");
    expect(paragraphs).toHaveLength(2);
    expect(paragraphs[1]!.textContent).toContain("Line one\nline two");
    const links = screen.getAllByRole("link");
    expect(links).toHaveLength(1);
    expect(links[0]!.getAttribute("href")).toBe("https://kit.example/a");
    expect(links[0]!.getAttribute("rel")).toBe("noopener noreferrer");
  });

  it("shows children instead of text", () => {
    render(email({ children: <table><tbody><tr><td>Cell</td></tr></tbody></table> }));
    expect(screen.getByRole("cell").textContent).toBe("Cell");
    expect(screen.queryByText("Hello")).toBeNull();
  });

  describe("recipients", () => {
    it.each([
      ["one", { to: [me] }, "to me"],
      ["two, the reader first", { to: [lisa, me] }, "to me, Lisa"],
      ["one and a copy", { to: [me], cc: [tom] }, "to me, cc Tom"],
      ["five", { to: [me, lisa, tom, lisa, tom] }, "to me and 4 more"],
      ["no names", { to: [{ email: "a@kit.example" }, { email: "b@kit.example" }] }, "to a@kit.example, b@kit.example"],
      ["a copy only", { cc: [me] }, "cc me"],
      ["a blind copy", { to: [lisa], bcc: [tom] }, "to Lisa, bcc Tom"],
    ] as const)("sums up %s", (_, people, text) => {
      render(email(people));
      expect(summary()).toBe(text);
    });

    it("sums up 40 recipients and 40 copies, and lists all of them", () => {
      const many = Array.from({ length: 40 }, (_, index) => ({ name: `Person ${index}`, email: `person-${index}@kit.example` }));
      render(email({ to: many, cc: many }));
      expect(summary()).toBe("to Person 0 and 39 more, cc Person 0 and 39 more");
      fireEvent.click(slot("email-recipients")!);
      expect(within(slot("email-details")!).getAllByText("<person-39@kit.example>")).toHaveLength(2);
    });

    it("lists full names and addresses in rows, without empty ones", () => {
      const long = `${"very-long-mailbox-name-".repeat(6)}@a-rather-long-department.kit.example`;
      render(email({ to: [me], cc: [{ email: long }], subject: "Late" }));
      const trigger = slot("email-recipients")!;
      expect(trigger.getAttribute("aria-expanded")).toBe("false");
      expect(trigger.tagName).toBe("BUTTON");
      fireEvent.click(trigger);
      expect(trigger.getAttribute("aria-expanded")).toBe("true");
      expect(document.getElementById(trigger.getAttribute("aria-controls")!)).toBe(slot("email-details"));
      expect(screen.getAllByRole("term").map((term) => term.textContent)).toEqual(["From", "To", "Cc", "Date", "Subject"]);
      expect(screen.getAllByRole("definition").map((value) => value.textContent)).toEqual(["Mark <mark@kit.example>", "Support <support@kit.example>", long, "09:12", "Late"]);
    });

    it("takes the app's own details", () => {
      render(email({ to: [me], details: <p>Own details</p> }));
      fireEvent.click(slot("email-recipients")!);
      expect(slot("email-details")!.textContent).toBe("Own details");
    });
  });

  it("does not collapse on its own", () => {
    render(email({ subject: "Late delivery" }));
    expect(screen.getByRole("heading", { name: "Late delivery" })).toBeTruthy();
    expect(slot("email-toggle")).toBeNull();
    fireEvent.click(screen.getByText("Mark"));
    expect(screen.getByText("Hello")).toBeTruthy();
  });

  it("opens from the whole row and closes from the header", () => {
    const onExpandedChange = vi.fn();
    render(email({ defaultExpanded: false, onExpandedChange, text: "First line\nsecond line" }));
    expect(slot("email-snippet")!.textContent).toBe("First line second line");
    expect(slot("email-content")).toBeNull();
    fireEvent.click(slot("email-snippet")!);
    expect(onExpandedChange).toHaveBeenLastCalledWith(true);
    fireEvent.click(slot("email-body")!);
    expect(onExpandedChange).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByText("09:12"));
    expect(onExpandedChange).toHaveBeenLastCalledWith(false);
    expect(slot("email-content")!.hidden).toBe(true);
  });

  it("opens and closes with the keyboard and keeps focus on the sender", () => {
    render(email({ defaultExpanded: false }));
    const toggle = screen.getByRole("button", { name: "Mark" });
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    toggle.focus();
    press(toggle, "Enter");
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    expect(document.activeElement).toBe(toggle);
    press(toggle, " ");
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
  });

  it("leaves controls and selected text in the header alone", () => {
    const onExpandedChange = vi.fn();
    const reply = vi.fn();
    render(email({ defaultExpanded: true, onExpandedChange, to: [me], actions: <button type="button" onClick={reply}>Reply</button>, meta: <a href="#log">Opened</a> }));
    fireEvent.click(screen.getByRole("button", { name: "Reply" }));
    fireEvent.click(screen.getByRole("link", { name: "Opened" }));
    fireEvent.click(slot("email-recipients")!);
    expect(reply).toHaveBeenCalledOnce();
    expect(onExpandedChange).not.toHaveBeenCalled();
    const address = slot("email-address")!;
    vi.spyOn(window, "getSelection").mockReturnValue({ isCollapsed: false, anchorNode: address.firstChild } as unknown as Selection);
    fireEvent.click(address);
    vi.restoreAllMocks();
    expect(onExpandedChange).not.toHaveBeenCalled();
  });

  it("follows a controlled state", () => {
    const onExpandedChange = vi.fn();
    const view = render(email({ isExpanded: false, onExpandedChange }));
    fireEvent.click(slot("email-message")!);
    expect(onExpandedChange).toHaveBeenCalledWith(true);
    expect(slot("email-snippet")).toBeTruthy();
    view.rerender(email({ isExpanded: true, onExpandedChange }));
    expect(slot("email-body")!.textContent).toBe("Hello");
  });

  it("opens a collapsed email when it is highlighted", () => {
    const view = render(email({ defaultExpanded: false }));
    view.rerender(email({ defaultExpanded: false, isHighlighted: true }));
    expect(slot("email-message")!.className).toContain("chat-highlight");
    view.rerender(email({ defaultExpanded: false }));
    expect(slot("email-body")).toBeTruthy();
  });

  it("renders quoted text on first opening and reports it", () => {
    const onQuotedExpandedChange = vi.fn();
    render(email({ quoted: <p>Earlier</p>, onQuotedExpandedChange }));
    expect(screen.queryByText("Earlier")).toBeNull();
    const button = screen.getByRole("button", { name: "Show quoted text" });
    expect(button.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(button);
    expect(screen.getByText("Earlier")).toBeTruthy();
    expect(onQuotedExpandedChange).toHaveBeenCalledWith(true);
    expect(screen.getByRole("button", { name: "Hide quoted text" }).getAttribute("aria-expanded")).toBe("true");
  });

  it("shows files as cards, or the app's own element", () => {
    const onOpenAttachment = vi.fn();
    const file = { id: "1", name: "offer.pdf", type: "application/pdf", size: 2048 };
    const view = render(email({ attachments: [file], onOpenAttachment }));
    fireEvent.click(screen.getByRole("button", { name: "Open offer.pdf" }));
    expect(onOpenAttachment).toHaveBeenCalledWith(file);
    view.rerender(email({ attachments: <p>Own files</p> }));
    expect(screen.getByText("Own files")).toBeTruthy();
    view.rerender(email({ attachments: [] }));
    expect(slot("attachment-list")).toBeNull();
  });

  it("says unread, sending, sent and failed in words, in a live region that is always there", () => {
    const onRetry = vi.fn();
    const view = render(email({ isUnread: true }));
    expect(within(slot("email-unread")!).getByText("Unread")).toBeTruthy();
    const live = slot("email-status")!;
    expect(live.getAttribute("aria-live")).toBe("polite");
    expect(live.textContent).toBe("");
    view.rerender(email({ status: "sending" }));
    expect(live.textContent).toBe("Sending…");
    view.rerender(email({ status: "sent" }));
    expect(live.textContent).toBe("Sent");
    view.rerender(email({ status: "failed", onRetry }));
    expect(live.textContent).toContain("Couldn't send");
    fireEvent.click(within(live).getByRole("button", { name: "Retry" }));
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it("shows a draft as not sent, always open, and opens it for editing", () => {
    const onOpen = vi.fn();
    const view = render(email({ status: "draft", defaultExpanded: false, onOpen }));
    expect(screen.getByRole("article", { name: "Unsent email from Mark" })).toBeTruthy();
    expect(slot("email-draft-label")!.textContent).toBe("Not sent");
    expect(screen.queryByText("09:12")).toBeNull();
    expect(slot("email-toggle")).toBeNull();
    fireEvent.click(screen.getByText("Hello"));
    fireEvent.click(screen.getByRole("button", { name: "Edit draft" }));
    expect(onOpen).toHaveBeenCalledTimes(2);
    view.rerender(email({ status: "draft", draftLabel: <><strong>Reply ready</strong> · not sent yet</>, onOpen, openLabel: "Edit reply" }));
    expect(slot("email-draft-label")!.textContent).toBe("Reply ready · not sent yet");
    expect(screen.getByRole("button", { name: "Edit reply" })).toBeTruthy();
  });

  it("uses translated copy", () => {
    render(<KitProvider messages={{ "to {recipients}": "aan {recipients}", me: "mij", "cc {recipients}": "kopie {recipients}", "Not sent": "Niet verzonden" }}>{email({ to: [me], cc: [lisa], status: "draft" })}</KitProvider>);
    expect(summary()).toBe("aan mij, kopie Lisa");
    expect(slot("email-draft-label")!.textContent).toBe("Niet verzonden");
  });
});

const run = (count: number) => Array.from({ length: count }, (_, index) => <EmailMessage key={index} sender={`Sender ${index}`} time={`Day ${index}`} text={`Text ${index}`} />);
const articles = () => screen.queryAllByRole("article").map((article) => article.getAttribute("aria-label")!.replace("Email from ", "").split(",")[0]);
const open = () => [...document.querySelectorAll('[data-slot="email-message"][data-expanded]')].map((article) => article.getAttribute("aria-label")!.replace("Email from ", "").split(",")[0]);

describe("EmailThread", () => {
  it("is a named group, so a list of threads adds no landmarks", () => {
    render(<EmailThread subject="Delivery">{email()}</EmailThread>);
    expect(screen.getByRole("group", { name: "Delivery" })).toBe(slot("email-thread"));
    expect(screen.queryByRole("region")).toBeNull();
  });

  it("shows the subject once, the count and the last activity, and opens the newest email", () => {
    render(<EmailThread subject="Late delivery" time="Today">{run(3)}</EmailThread>);
    expect(screen.getAllByRole("heading", { name: "Late delivery" })).toHaveLength(1);
    expect(slot("email-thread")!.textContent).toContain("3 messages · Last activity: Today");
    expect(open()).toEqual(["Sender 2"]);
  });

  it("opens unread emails, and the newest email also when a draft follows it", () => {
    render(<EmailThread subject="Late delivery">
      <EmailMessage sender="A" isUnread text="a" />
      <EmailMessage sender="B" text="b" />
      <EmailMessage sender="C" text="c" />
      <EmailMessage sender="D" status="draft" text="d" />
    </EmailThread>);
    expect(open()).toEqual(["A", "C", "Unsent email from D"]);
    expect(slot("email-thread")!.textContent).toContain("3 messages");
  });

  it("folds older emails, moves focus into them when opened, and never folds just one", () => {
    const view = render(<EmailThread subject="Late delivery">{run(6)}</EmailThread>);
    expect(articles()).toEqual(["Sender 3", "Sender 4", "Sender 5"]);
    fireEvent.click(screen.getByRole("button", { name: "3 earlier messages" }));
    expect(articles()).toHaveLength(6);
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Sender 0" }));
    view.unmount();
    render(<EmailThread subject="Late delivery">{run(4)}</EmailThread>);
    expect(articles()).toHaveLength(4);
  });

  it("keeps an unread email out of the fold, also after it was read and after a reply arrives", () => {
    const thread = (count: number, unread: boolean) => <EmailThread subject="Late delivery">{run(count).map((item, index) => index === 2 && unread ? <EmailMessage {...item.props} key={index} isUnread /> : item)}</EmailThread>;
    const view = render(thread(7, true));
    expect(articles()[0]).toBe("Sender 2");
    view.rerender(thread(7, false));
    expect(articles()[0]).toBe("Sender 2");
    view.rerender(thread(8, false));
    expect(articles()).toHaveLength(6);
  });

  it("shows a highlighted email from the fold", () => {
    const thread = (highlighted: boolean) => <EmailThread subject="Late delivery">{run(7).map((item, index) => index === 0 ? <EmailMessage {...item.props} key={index} isHighlighted={highlighted} /> : item)}</EmailThread>;
    const view = render(thread(false));
    expect(articles()[0]).toBe("Sender 4");
    view.rerender(thread(true));
    expect(articles()[0]).toBe("Sender 0");
    expect(open()).toEqual(["Sender 0", "Sender 6"]);
  });

  it("closes to one row and mounts its emails on first opening", () => {
    const onExpandedChange = vi.fn();
    render(<EmailThread subject="Late delivery" count={12} sender="Mark" time="09:12" isUnread meta="Bounced" defaultExpanded={false} onExpandedChange={onExpandedChange}>{run(2)}</EmailThread>);
    const toggle = within(screen.getByRole("heading")).getByRole("button", { name: "Late delivery" });
    expect(articles()).toEqual([]);
    for (const text of ["12", "Mark", "09:12", "Bounced", "Unread"]) expect(screen.getByText(text)).toBeTruthy();
    toggle.focus();
    press(toggle, "Enter");
    expect(onExpandedChange).toHaveBeenLastCalledWith(true);
    expect(document.activeElement).toBe(toggle);
    expect(articles()).toEqual(["Sender 0", "Sender 1"]);
    fireEvent.click(screen.getByText("Last activity: 09:12"));
    expect(onExpandedChange).toHaveBeenLastCalledWith(false);
    expect(slot("email-thread-messages")!.hidden).toBe(true);
  });
});

describe("who sent it", () => {
  it("opens the details to the real address, also without recipients", () => {
    render(<EmailMessage sender="Mark" email="mark@example.com" text="Hello" />);
    fireEvent.click(screen.getByRole("button", { name: "Show details" }));
    expect(screen.getByText("<mark@example.com>", { selector: '[data-slot="email-details"] *' })).toBeInTheDocument();
  });
  it("shows the real address instead of a name that poses as another one", () => {
    render(<EmailMessage sender="service@bank.example" email="x@evil.example" text="Hello" />);
    expect(screen.getByRole("article", { name: "Email from x@evil.example" })).toBeInTheDocument();
    expect(document.querySelector('[data-slot="email-sender"]')).toHaveTextContent("x@evil.example");
  });
});
