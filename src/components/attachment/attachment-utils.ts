import { File, FileSpreadsheet, FileText, FileType, Image, type LucideIcon } from "lucide-react";
import { cachedNumberFormat } from "../../lib/intl-formatters";

/** Human-readable base-1024 size using the requested locale's digits. */
export function formatFileSize(bytes: number, locale?: string): string {
  const safe = Number.isFinite(bytes) ? Math.max(0, bytes) : 0;
  if (safe < 1024) return `${cachedNumberFormat(locale, { maximumFractionDigits: 0 }).format(safe)} B`;
  if (safe < 1024 * 1024) return `${cachedNumberFormat(locale, { maximumFractionDigits: 0 }).format(safe / 1024)} KB`;
  return `${cachedNumberFormat(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(safe / (1024 * 1024))} MB`;
}

/** An image by MIME type or filename extension. */
export function isImageFile(type: string, name = ""): boolean {
  return type.toLowerCase().startsWith("image/") || /\.(png|jpe?g|gif|webp|svg|avif|heic)$/i.test(name);
}

/** The start and the end of a long file name, so the extension stays visible. */
export function middleName(name: string): string {
  if (name.length <= 24) return name;
  const dot = name.lastIndexOf(".");
  const extension = dot > 0 && name.length - dot <= 12 ? name.slice(dot) : "";
  const tail = extension ? name.slice(Math.max(12, dot - 3), dot) + extension : name.slice(-8);
  return `${name.slice(0, 12)}…${tail}`;
}

/** Choose a file glyph from MIME type, falling back to the filename extension. */
export function attachmentIcon(type: string, name = ""): LucideIcon {
  const mime = type.toLowerCase();
  const extension = name.toLowerCase().split(".").pop() ?? "";
  if (isImageFile(type, name)) return Image;
  if (mime === "application/pdf" || extension === "pdf") return FileText;
  if (mime.includes("spreadsheet") || mime.includes("excel") || mime === "text/csv" || /^(xlsx?|csv|ods)$/.test(extension)) return FileSpreadsheet;
  if (mime.includes("wordprocessingml") || mime === "application/msword" || /^(docx?|odt)$/.test(extension)) return FileType;
  if (mime.startsWith("text/") || /^(txt|md|markdown|rtf)$/.test(extension)) return FileText;
  return File;
}
