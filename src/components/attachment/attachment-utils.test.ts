import { File, FileSpreadsheet, FileText, Image, FileType } from "lucide-react";
import { describe, expect, it } from "vitest";
import { attachmentIcon, formatFileSize } from "./attachment-utils";

describe("formatFileSize", () => {
  it.each([[0, "0 B"], [1023, "1,023 B"], [1024, "1 KB"], [12 * 1024, "12 KB"], [3.4 * 1024 * 1024, "3.4 MB"]])("formats %s bytes as %s", (bytes, expected) => {
    expect(formatFileSize(bytes, "en-US")).toBe(expected);
  });
  it("uses locale digits and separators", () => {
    expect(formatFileSize(1234 * 1024 * 1024, "de-DE")).toBe("1.234,0 MB");
  });
});

describe("attachmentIcon", () => {
  it.each([
    ["image/png", "photo.png", Image],
    ["application/pdf", "report.pdf", FileText],
    ["application/octet-stream", "report.PDF", FileText],
    ["application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "book.xlsx", FileSpreadsheet],
    ["application/octet-stream", "data.csv", FileSpreadsheet],
    ["application/msword", "letter.doc", FileType],
    ["text/markdown", "notes.md", FileText],
    ["application/octet-stream", "binary.bin", File],
  ])("selects an icon for %s / %s", (type, name, icon) => {
    expect(attachmentIcon(type as string, name as string)).toBe(icon);
  });
});
