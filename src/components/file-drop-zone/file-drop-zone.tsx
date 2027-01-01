"use client";

import { useKitMessages, useKitTranslation } from "../../providers/kit-messages";
import { UploadCloud } from "lucide-react";
import { useId, useState, type HTMLAttributes, type Ref } from "react";
import { useLocale } from "react-aria";
import { Button as AriaButton, DropZone, FileTrigger } from "react-aria-components";
import { cn } from "../../lib/cn";
import { formatSizeLimit } from "../../lib/file-size";
import { IconTile } from "../icon/icon-tile";

/** File intake constraints apply equally to file chooser and dropped files. */
export interface FileDropZoneProps extends Omit<HTMLAttributes<HTMLDivElement>, "onDrop" | "onError"> {
  ref?: Ref<HTMLDivElement>;
  /** Visible and accessible label. */
  label: string;
  /** MIME types, wildcard MIME families, or extensions (for example image/*, .pdf). */
  accept?: string[];
  /** Maximum bytes per file. People read it as a size: `5_000_000` and `5 * 1024 * 1024` are both "5 MB". */
  maxSize?: number;
  /** Accept several files at once. @default true */
  multiple?: boolean;
  /** Turns the drop zone off. */
  isDisabled?: boolean;
  /** Called only when the entire selection is valid; an invalid batch is rejected atomically. */
  onFiles: (files: File[]) => void;
}

function matches(file: File, accept: string[]) {
  return !accept.length || accept.some((type) => {
    const normalized = type.trim().toLowerCase();
    if (normalized.startsWith(".")) return file.name.toLowerCase().endsWith(normalized);
    return normalized.endsWith("/*") ? file.type.toLowerCase().startsWith(normalized.slice(0, -1)) : file.type.toLowerCase() === normalized;
  });
}

/**
 * Accessible file intake through drag/drop or a keyboard-operated file chooser.
 * Use for attachments and import files. This component validates and reports files;
 * it does not upload them or replace an attachment list with upload progress.
 *
 * Localize Kit-owned accessible names, actions and announcements with
 * `KitProvider messages` (or nested `KitProvider messages`). Existing
 * label/empty-state props still take precedence. The complete catalog is in
 * `@revido/kit/docs/localization.md`.
 */
export function FileDropZone({ ref, label, accept = [], maxSize, multiple = true, isDisabled = false,
  onFiles, children, className, ...props }: FileDropZoneProps) {
  const t = useKitMessages();
  const translation = useKitTranslation();
  const { locale } = useLocale();
  const size = maxSize === undefined ? "" : formatSizeLimit(maxSize, locale);
  const id = useId();
  const [errors, setErrors] = useState<string[]>([]);
  const [reading, setReading] = useState(false);
  function receive(files: File[]) {
    if (isDisabled || !files.length) return;
    const next: string[] = [];
    if (!multiple && files.length > 1) next.push(t("Choose only one file."));
    for (const file of files) {
      if (!matches(file, accept)) next.push(t("{file}: file type is not accepted. Allowed: {types}.", { file: file.name, types: accept.join(", ") }));
      if (maxSize !== undefined && file.size > maxSize) {
        // An app may still translate the message this one replaces.
        const earlier = translation("{file}: exceeds the {maxSize} byte size limit.", { file: file.name, maxSize });
        next.push(translation("{file}: larger than {size}.", { file: file.name, size }) ?? earlier ?? t("{file}: larger than {size}.", { file: file.name, size }));
      }
    }
    setErrors(next);
    if (!next.length) onFiles(files);
  }
  return <DropZone {...props} ref={ref} data-slot="file-drop-zone" aria-label={label} isDisabled={isDisabled}
    aria-describedby={[props["aria-describedby"], `${id}-help`, errors.length ? `${id}-errors` : undefined].filter(Boolean).join(" ")}
    aria-busy={reading || undefined} getDropOperation={() => "copy"}
    onDrop={async (event) => {
      setReading(true);
      try { receive(await Promise.all(event.items.filter((item) => item.kind === "file").map((item) => item.getFile()))); }
      catch { setErrors([t("Could not read the dropped files. Choose the files again.")]); }
      finally { setReading(false); }
    }}
    className={cn("group flex flex-col items-center gap-2 rounded-card border border-dashed border-input bg-background-raised p-6 text-body text-foreground outline-none transition-opacity duration-(--duration-fast) ease-standard motion-reduce:transition-none focus-visible:ring-2 focus-visible:ring-ring data-[drop-target]:border-ring data-[drop-target]:bg-primary-subtle disabled:opacity-50", reading && "opacity-70", className)}>
    <IconTile
      as={UploadCloud}
      size="lg"
      shape="circle"
      variant="outline"
      tone="secondary"
      className="border-border transition-colors duration-(--duration-fast) ease-standard group-hover:border-input-hover group-data-[drop-target]:border-primary/60 group-hover:[&_svg]:text-primary-text group-data-[drop-target]:[&_svg]:text-primary-text motion-reduce:transition-none"
    />
    <span className="font-medium">{label}</span>
    {children ?? <span className="text-foreground-tertiary">{t("Drop files here or choose files")}</span>}
    <span id={`${id}-help`} className="text-xs text-foreground-tertiary">
      {accept.length ? t("Accepted: {types}. ", { types: accept.join(", ") }) : t("All file types. ")}{maxSize !== undefined ? translation("Maximum {size} per file.", { size }) ?? translation("Maximum {maxSize} bytes per file.", { maxSize }) ?? t("Maximum {size} per file.", { size }) : ""}
    </span>
    <FileTrigger acceptedFileTypes={accept} allowsMultiple={multiple} onSelect={(files) => receive(Array.from(files ?? []))}>
      <AriaButton isDisabled={isDisabled || reading} aria-label={t("Choose files for {label}", { label })}
        aria-describedby={[props["aria-describedby"], `${id}-help`, errors.length ? `${id}-errors` : undefined].filter(Boolean).join(" ")}
        className="h-control rounded-button border border-input px-3 outline-none transition-[background-color,box-shadow] duration-(--duration-fast) ease-standard motion-reduce:transition-none hover:bg-background-hover pressed:bg-background-active focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50">{t("Choose files")}</AriaButton>
    </FileTrigger>
    {errors.length ? <div id={`${id}-errors`} role="alert" aria-label={t("{label} errors", { label })} className="text-xs text-destructive">{errors.map((error, index) => <p className="m-0" key={index}>{error}</p>)}</div> : null}
  </DropZone>;
}
