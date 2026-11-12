import { describe, expect, it } from "vitest";
import { groupChatMessages, type ChatMessage } from "./group-chat-messages";
const message = (id: string, timestamp: string, overrides: Partial<ChatMessage> = {}): ChatMessage => ({ id, timestamp, senderId: "jan", direction: "in", ...overrides });
const options = { locale: "en-GB", timeZone: "Europe/Amsterdam", now: new Date("2026-10-21T12:00:00Z") };
describe("groupChatMessages", () => {
  it("sorts timestamps then a provided tiebreak without mutating input; equal ties remain stable", () => {
    const items = [message("c", "2026-10-21T10:01Z", { tiebreak: 2 }), message("b", "2026-10-21T10:00Z", { tiebreak: 2 }), message("a", "2026-10-21T10:00Z", { tiebreak: 1 }), message("d", "2026-10-21T10:01Z", { tiebreak: 2 })];
    expect(groupChatMessages(items, options)[0]!.groups[0]!.items.map((m) => m.id)).toEqual(["a", "b", "c", "d"]);
    expect(items[0]!.id).toBe("c");
  });
  it("uses calendar midnight in the requested zone and never groups across days", () => {
    const result = groupChatMessages([message("a", "2026-10-20T21:59Z"), message("b", "2026-10-20T22:00Z")], options);
    expect(result.map((s) => [s.key, s.label])).toEqual([["2026-10-20", "Yesterday"], ["2026-10-21", "Today"]]);
  });
  it.each(["2026-03-29T22:30:00Z", "2026-10-25T23:30:00Z"])("recognizes yesterday across DST (%s)", (now) => {
    const previous = now.includes("03-") ? "2026-03-28T23:10Z" : "2026-10-24T22:10Z";
    expect(groupChatMessages([message("a", previous)], { ...options, now: new Date(now) })[0]!.label).toBe("Yesterday");
  });
  it("formats weekdays, older dates and catalog labels with Intl", () => {
    const result = groupChatMessages([message("a", "2025-10-01T10:00Z"), message("b", "2026-10-18T10:00Z"), message("c", "2026-10-21T10:00Z")], { ...options, locale: "nl-NL", messages: { Today: "Vandaag", Yesterday: "Gisteren" } });
    expect(result.map((s) => s.label)).toEqual(["1 oktober 2025", "zondag", "Vandaag"]);
  });
  it("splits at gaps, sender changes, mixed directions and system notices; exact gap is inclusive", () => {
    const items = [message("a", "2026-10-21T10:00Z"), message("b", "2026-10-21T10:05Z"), message("c", "2026-10-21T10:10:00.001Z"), message("d", "2026-10-21T10:11Z", { direction: "out" }), message("e", "2026-10-21T10:12Z", { direction: "system" }), message("f", "2026-10-21T10:13Z", { direction: "out" }), message("g", "2026-10-21T10:14Z", { senderId: "anna", direction: "out" })];
    expect(groupChatMessages(items, options)[0]!.groups.map((g) => g.items.map((m) => m.id))).toEqual([["a", "b"], ["c"], ["d"], ["e"], ["f"], ["g"]]);
    expect(groupChatMessages(items.slice(0, 2), { ...options, groupGapMs: 0 })[0]!.groups).toHaveLength(2);
  });
  it("retains consumer fields and supports a custom comparator", () => {
    const items = [{ ...message("b", "2026-10-21T10:00Z"), body: "B" }, { ...message("a", "2026-10-21T10:00Z"), body: "A" }];
    expect(groupChatMessages(items, { ...options, compareTiebreak: (a, b) => a.id.localeCompare(b.id) })[0]!.groups[0]!.items[0]!.body).toBe("A");
  });
  it("returns no sections for empty data and rejects invalid dates, zones and gap values", () => {
    expect(groupChatMessages([], options)).toEqual([]);
    expect(() => groupChatMessages([message("bad", "bad")], options)).toThrow(RangeError);
    expect(() => groupChatMessages([], { ...options, timeZone: "Invalid/Zone" })).toThrow(RangeError);
    expect(() => groupChatMessages([], { ...options, now: new Date("bad") })).toThrow(RangeError);
    expect(() => groupChatMessages([], { ...options, groupGapMs: -1 })).toThrow(RangeError);
  });
});
