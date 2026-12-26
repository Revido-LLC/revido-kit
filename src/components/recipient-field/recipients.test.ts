import { describe, expect, it } from "vitest";
import { formatRecipient, isEmailAddress, isFinishedEntry, mergeRecipients, parseRecipients, pastedEntries, recipientName } from "./recipients";

describe("isEmailAddress", () => {
  it.each(["mark@example.com", "m.v+news@mail.example.co.uk", "jörg@bücher.example", "o'neil@example.org", "a@xn--bcher-kva.example"])("accepts %s", (text) => {
    expect(isEmailAddress(text)).toBe(true);
  });
  it.each(["", "mark", "mark@", "@example.com", "mark@example", "a b@example.com", "a@@example.com", ".a@example.com", "a..b@example.com", "a@-x.com", "a@example..com", "<a@example.com>", "a@example.c0m,", "a@1.2.3.4"])("refuses %j", (text) => {
    expect(isEmailAddress(text)).toBe(false);
  });
});

describe("parseRecipients", () => {
  it("reads a name with an address", () => {
    expect(parseRecipients("Mark Visser <mark@example.com>")).toEqual([{ name: "Mark Visser", email: "mark@example.com" }]);
    expect(parseRecipients("<mark@example.com>")).toEqual([{ email: "mark@example.com" }]);
    expect(parseRecipients("mark@example.com <Mark@example.com>")).toEqual([{ email: "Mark@example.com" }]);
  });
  it("keeps commas, brackets and escaped quotes inside a quoted name", () => {
    expect(parseRecipients('"Visser, Mark" <mark@example.com>, "Lisa \\"Lis\\" <3 Bos" <lisa@example.com>')).toEqual([
      { name: "Visser, Mark", email: "mark@example.com" },
      { name: 'Lisa "Lis" <3 Bos', email: "lisa@example.com" },
    ]);
  });
  it("splits lists on commas, semicolons and new lines", () => {
    expect(parseRecipients("a@example.com, b@example.com;c@example.com\r\nd@example.com\n\n").map(({ email }) => email)).toEqual(["a@example.com", "b@example.com", "c@example.com", "d@example.com"]);
  });
  it("splits addresses that only have spaces between them", () => {
    expect(parseRecipients("a@example.com b@example.com\tc@example.com")).toHaveLength(3);
  });
  it("loses nothing: every address in broken text comes back", () => {
    for (const text of [
      '"Visser, Mark <a@example.com>, b@example.com',
      "Mark <a@example.com, b@example.com",
      "Mark <a@example.com, b@example.com>",
      'Mark "M <a@example.com>; b@example.com',
      "a@example.com> , <b@example.com",
      "Mark <> a@example.com, b@example.com",
    ]) {
      const found = parseRecipients(text).map(formatRecipient).join(" ");
      expect(found, text).toContain("a@example.com");
      expect(found, text).toContain("b@example.com");
    }
    expect(parseRecipients("nobody, a@example.com")).toEqual([{ email: "nobody" }, { email: "a@example.com" }]);
  });
  it("reads back what formatRecipient writes", () => {
    for (const recipient of [{ email: "a@example.com" }, { email: "a@example.com", name: "Ann" }, { email: "a@example.com", name: 'Bos, "Ann" \\ <x>' }, { email: "a@example.com", name: "x@y.example" }]) {
      expect(parseRecipients(formatRecipient(recipient))).toEqual([recipient]);
    }
  });
});

describe("typed and pasted text", () => {
  it.each([["mark@example.com,", true], ["mark;", true], ["mark@example.com ", true], ["Mark <mark@example.com> ", true], ["Mark ", false], ["mark@example ", false], ["mark@example.com", false], ['"Visser,', false], ['"Visser, Mark" <mark@example.com>,', true], ['a@example.com, "Visser, Mark" <m', true]])("%j finished: %s", (text, finished) => {
    expect(isFinishedEntry(text)).toBe(finished);
  });
  it("lets the browser insert a part of an address", () => {
    expect(pastedEntries("mark", "@example", "")).toBeNull();
    expect(pastedEntries("mark", "@example.com", "")).toBe("mark@example.com");
  });
  it("keeps a typed address apart from a pasted list", () => {
    expect(parseRecipients(pastedEntries("x@example.com", "a@example.com, b@example.com", "")!)).toHaveLength(3);
  });
});

describe("mergeRecipients", () => {
  it("ignores duplicates without looking at case and says where they are", () => {
    const result = mergeRecipients([{ email: "a@example.com" }], [{ email: "A@Example.com" }, { email: "b@example.com" }, { email: "B@example.com" }, { email: "c@example.com" }], {
      fieldOf: (key) => (key === "c@example.com" ? "Cc" : undefined),
    });
    expect(result.next.map(({ email }) => email)).toEqual(["a@example.com", "b@example.com"]);
    expect(result.duplicates.map(({ field }) => field)).toEqual([undefined, undefined, "Cc"]);
  });
  it("hands back what does not fit", () => {
    const result = mergeRecipients([], [{ email: "a@example.com" }, { email: "b@example.com" }], { room: 1 });
    expect(result.added).toHaveLength(1);
    expect(result.overflow).toEqual([{ email: "b@example.com" }]);
  });
  it("never shows a name that looks like another address", () => {
    expect(recipientName({ email: "real@example.com", name: "boss@example.org" })).toBe("real@example.com");
    expect(recipientName({ email: "real@example.com", name: " Boss " })).toBe("Boss");
  });
});

describe("text from other programs", () => {
  it("reads the list Outlook copies, with the last name first", () => {
    expect(parseRecipients("Visser, Mark <mark@example.com>; Jansen, Lisa <lisa@example.com>")).toEqual([
      { name: "Visser, Mark", email: "mark@example.com" },
      { name: "Jansen, Lisa", email: "lisa@example.com" },
    ]);
    expect(parseRecipients("Visser, Mark <mark@example.com>")).toEqual([{ name: "Visser, Mark", email: "mark@example.com" }]);
    expect(parseRecipients("'Mark Visser' <mark@example.com>")).toEqual([{ name: "Mark Visser", email: "mark@example.com" }]);
  });
  it("never makes one person of several", () => {
    expect(parseRecipients("a@example.com, Mark <mark@example.com>")).toHaveLength(2);
    expect(parseRecipients("not an address; Mark <mark@example.com>")).toHaveLength(2);
    expect(parseRecipients("Mark, Lisa, Amir <amir@example.com>").map(({ email }) => email)).toEqual(["Mark", "Lisa", "amir@example.com"]);
    expect(parseRecipients('Mark, "Bos, Lisa" <lisa@example.com>')).toHaveLength(2);
  });
  it("splits on wide separators and reads copied links", () => {
    expect(parseRecipients("a@example.com，b@example.com；c@example.com").map(({ email }) => email)).toEqual(["a@example.com", "b@example.com", "c@example.com"]);
    expect(parseRecipients("mailto:mark@example.com?subject=Hi")).toEqual([{ email: "mark@example.com" }]);
    expect(parseRecipients("Mark <mailto:mark@example.com>")).toEqual([{ name: "Mark", email: "mark@example.com" }]);
  });
  it("takes invisible characters out of an address and refuses them in one", () => {
    expect(parseRecipients("\u200bmark@example.com\u202c, Lisa <lisa\u00ad@example.com>").map(({ email }) => email)).toEqual(["mark@example.com", "lisa@example.com"]);
    expect(isEmailAddress("\u200bmark@example.com")).toBe(false);
    expect(isEmailAddress("mark\u202e@example.com")).toBe(false);
  });
  it("leaves one name from a spreadsheet to the search", () => {
    expect(pastedEntries("", "Mark Visser\r\n", "")).toBeNull();
    expect(pastedEntries("", "mark@example.com\n", "")).toBe("mark@example.com");
  });
  it.each(["Visser, Mark", "'Mark'", "王、李", 'Mark "M" Visser'])("reads back the name %j", (name) => {
    expect(parseRecipients(formatRecipient({ name, email: "mark@example.com" }))).toEqual([{ name, email: "mark@example.com" }]);
  });
});
