import { File, FileSpreadsheet, FileText, FileType, Image, type LucideIcon } from "lucide-react";

/** Human-readable base-1024 size using the requested locale's digits. */
export function formatFileSize(bytes: number, locale?: string): string {
  const safe = Number.isFinite(bytes) ? Math.max(0, bytes) : 0;
  if (safe < 1024) return `${new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(safe)} B`;
  if (safe < 1024 * 1024) return `${new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(safe / 1024)} KB`;
  return `${new Intl.NumberFormat(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(safe / (1024 * 1024))} MB`;
}

/** Choose a file glyph from MIME type, falling back to the filename extension. */
export function attachmentIcon(type: string, name = ""): LucideIcon {
  const mime = type.toLowerCase();
  const extension = name.toLowerCase().split(".").pop() ?? "";
  if (mime.startsWith("image/") || /^(png|jpe?g|gif|webp|svg|avif|heic)$/.test(extension)) return Image;
  if (mime === "application/pdf" || extension === "pdf") return FileText;
  if (mime.includes("spreadsheet") || mime.includes("excel") || mime === "text/csv" || /^(xlsx?|csv|ods)$/.test(extension)) return FileSpreadsheet;
  if (mime.includes("wordprocessingml") || mime === "application/msword" || /^(docx?|odt)$/.test(extension)) return FileType;
  if (mime.startsWith("text/") || /^(txt|md|markdown|rtf)$/.test(extension)) return FileText;
  return File;
}
