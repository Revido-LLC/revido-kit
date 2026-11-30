"use client";

import { createColumnHelper, type ColumnDef, type DeepKeys, type RowData } from "@tanstack/react-table";
import { MoreHorizontal } from "lucide-react";
import { createContext, useContext, type ReactNode } from "react";
import { useLocale } from "react-aria";
import { cn } from "../../lib/cn";
import { useKitMessages } from "../../providers/kit-messages";
import { Amount } from "../amount/amount";
import { Avatar, type AvatarShape } from "../avatar/avatar";
import { Badge, type BadgeTone } from "../badge/badge";
import { Button } from "../button/button";
import { Icon } from "../icon/icon";
import { Menu, MenuItem, MenuTrigger } from "../menu/menu";
import { Tooltip } from "../tooltip/tooltip";
import type { DataTableBreakpoint, DataTableColumnMeta, DataTableColumnWidth, DataTableFeatures } from "./data-table";
import { priorityFor, type DataTableColumnKind, type DataTablePriority } from "./data-table.meta";
import type { LucideIcon } from "lucide-react";

/** Set by DataTable so cells know how the table presents itself. */
export const DataTableAppearanceContext = createContext<"default" | "elevated">("default");

/** Options every column preset accepts. */
export interface DataTableColumnOptions {
  /** Column header text. */
  header: string;
  /** Required for an accessor function; defaults to the accessor key. */
  id?: string;
  /** Header sorting. @default false */
  enableSorting?: boolean;
  /** Responsive priority: 1 always shown, 2/3/4 leave the grid below the sm/md/lg viewport breakpoints (640/768/1024px). */
  priority?: DataTablePriority;
  /** Leave the grid below this viewport breakpoint instead of wrapping. Wins over `priority`. */
  hideBelow?: DataTableBreakpoint;
  /** Override the preset's minimum width. */
  minWidth?: DataTableColumnWidth;
  /** Pin while scrolling sideways. */
  pin?: "start" | "end";
}

export interface DataTableMoneyOptions<TData> extends DataTableColumnOptions {
  /** ISO 4217 code, or a function of the row for mixed-currency tables. Omit for a plain number. */
  currency?: string | ((row: TData) => string | undefined);
  /** The value is an integer in minor units (cents). Requires a currency. */
  minorUnits?: boolean;
  /** Colour by sign (credit notes, variances). @default "default" */
  tone?: "default" | "sign";
}

export interface DataTableNumberOptions extends DataTableColumnOptions {
  /** Quiet suffix such as "pts" or "h". */
  unit?: string;
  /** Intl number formatting; decimals follow the Amount defaults. */
  maximumFractionDigits?: number;
}

export interface DataTableDateOptions extends DataTableColumnOptions {
  /** Intl options; default is a compact "12 Nov 2026". */
  format?: Intl.DateTimeFormatOptions;
}

export interface DataTableIdentifierOptions extends DataTableColumnOptions {
  /** Monospaced digits. @default false (tabular figures) */
  mono?: boolean;
}

export interface DataTableStackOptions<TData> extends DataTableColumnOptions {
  /** Second, quiet line: a project under a Client, an email under a name. */
  secondary?: (row: TData) => ReactNode;
  /** Replace the first line (the accessor value by default). */
  primary?: (row: TData) => ReactNode;
  /** Leading avatar with initials from the first line: a circle for people, a rounded square for companies. */
  avatar?: AvatarShape;
  /** Image for the avatar. */
  avatarSrc?: (row: TData) => string | null | undefined;
}

export interface DataTableStatusOptions<TData> extends DataTableColumnOptions {
  /** Badge tone per status value, or a function. Unknown values are neutral. */
  tone?: Readonly<Record<string, BadgeTone>> | ((value: string, row: TData) => BadgeTone);
  /** Display label per status value, or a function. Defaults to the value. */
  label?: Readonly<Record<string, ReactNode>> | ((value: string, row: TData) => ReactNode);
}

/** One row action: an icon button with a tooltip, or an item in the overflow menu. */
export interface DataTableRowAction {
  id: string;
  /** Accessible name and tooltip. Include the record ("Download INV-0042") so a screen reader hears which row. */
  label: string;
  /** Icon for an inline button. */
  icon?: LucideIcon;
  onPress?: () => void;
  href?: string;
  tone?: "default" | "danger";
  isDisabled?: boolean;
  /** Keeps a disabled inline button focusable and explains why. */
  disabledReason?: string;
}

export interface DataTableActionsOptions<TData> {
  /** Header text, visually hidden. @default "Actions" */
  header?: string;
  id?: string;
  /** Inline icon buttons (up to three). Each needs an `icon`. */
  actions?: (row: TData) => readonly DataTableRowAction[];
  /** Less common actions in an overflow menu button. */
  menu?: (row: TData) => readonly DataTableRowAction[];
  /** Name of the overflow button, ideally with the record. @default "More actions" */
  menuLabel?: string | ((row: TData) => string);
  /**
   * `hover` fades the buttons in on row hover, focus-within and selection (always visible on touch);
   * `always` keeps them visible. The default follows the table: `hover` when `appearance="elevated"`.
   */
  reveal?: "auto" | "always" | "hover";
  priority?: DataTablePriority;
  hideBelow?: DataTableBreakpoint;
  /** Pin while scrolling sideways. */
  pin?: "start" | "end";
}

function RowActions({ actions = [], menu = [], menuLabel, reveal = "auto" }: { actions?: readonly DataTableRowAction[]; menu?: readonly DataTableRowAction[]; menuLabel?: string; reveal?: "auto" | "always" | "hover" }) {
  const t = useKitMessages();
  const appearance = useContext(DataTableAppearanceContext);
  const hover = reveal === "hover" || (reveal === "auto" && appearance === "elevated");
  return (
    <div
      data-slot="data-table-actions"
      data-reveal={hover ? "hover" : "always"}
      className={cn(
        "flex items-center justify-end gap-1",
        // Hover-revealed controls also appear on keyboard focus, selection and coarse pointers. Native :hover and :focus-within, not
        // React Aria's data-hovered: a row without row actions or selection is not React Aria-hoverable.
        hover && "opacity-0 transition-opacity duration-(--duration-fast) ease-standard group-[:hover]/row:opacity-100 group-[:focus-within]/row:opacity-100 group-selected/row:opacity-100 focus-within:opacity-100 pointer-coarse:opacity-100 motion-reduce:transition-none",
      )}
    >
      {actions.map((action) => (
        <Tooltip key={action.id} content={action.label}>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={action.label}
            href={action.href}
            onPress={action.onPress}
            disabled={action.isDisabled}
            disabledReason={action.disabledReason}
          >
            {action.icon ? <Icon as={action.icon} size="md" /> : null}
          </Button>
        </Tooltip>
      ))}
      {menu.length ? (
        <MenuTrigger>
          <Button variant="ghost" size="icon-sm" aria-label={menuLabel ?? t("More actions")}><Icon as={MoreHorizontal} size="md" /></Button>
          <Menu placement="bottom end">
            {menu.map((action) => (
              <MenuItem key={action.id} id={action.id} tone={action.tone} href={action.href} isDisabled={action.isDisabled} disabledReason={action.disabledReason} onAction={action.onPress}>{action.label}</MenuItem>
            ))}
          </Menu>
        </MenuTrigger>
      ) : null}
    </div>
  );
}

function ActionsHeader({ text }: { text?: string }) {
  const t = useKitMessages();
  return <span className="sr-only">{text ?? t("Actions")}</span>;
}

function parseDate(value: unknown): { date: Date; dateOnly: boolean } | null {
  if (value == null || value === "") return null;
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : { date: value, dateOnly: false };
  const text = typeof value === "string" ? value : typeof value === "number" ? undefined : String(value);
  // A date without a time is a calendar day: read and format it in UTC so it never shifts a day.
  const dateOnly = typeof text === "string" && /^\d{4}-\d{2}-\d{2}$/.test(text);
  const date = new Date(typeof value === "number" ? value : text!);
  return Number.isNaN(date.getTime()) ? null : { date, dateOnly };
}

const compactDate: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" };

function Empty() {
  const t = useKitMessages();
  return <><span aria-hidden>—</span><span className="sr-only">{t("Not available")}</span></>;
}

function DateCell({ value, format }: { value: unknown; format?: Intl.DateTimeFormatOptions }) {
  const { locale } = useLocale();
  const parsed = parseDate(value);
  if (!parsed) return <span className="whitespace-nowrap text-foreground-tertiary"><Empty /></span>;
  const text = new Intl.DateTimeFormat(locale, { ...(format ?? compactDate), ...(parsed.dateOnly ? { timeZone: "UTC" } : null) }).format(parsed.date);
  const iso = parsed.dateOnly ? parsed.date.toISOString().slice(0, 10) : parsed.date.toISOString();
  return <time dateTime={iso} className="whitespace-nowrap tabular-nums">{text}</time>;
}

function StackCell({ primary, secondary, avatar, avatarSrc, nameForAvatar }: { primary: ReactNode; secondary?: ReactNode; avatar?: AvatarShape; avatarSrc?: string | null; nameForAvatar?: string }) {
  const title = (node: ReactNode) => (typeof node === "string" || typeof node === "number" ? String(node) : undefined);
  return (
    <div data-slot="data-table-stack" className="flex min-w-0 items-center gap-3">
      {avatar ? <Avatar shape={avatar} size="lg" name={nameForAvatar ?? title(primary) ?? ""} src={avatarSrc ?? undefined} className="shrink-0" /> : null}
      <div className="flex min-w-0 flex-col">
        <span data-slot="data-table-stack-primary" title={title(primary)} className="truncate text-body font-medium text-foreground">{primary}</span>
        {secondary != null && secondary !== false ? <span data-slot="data-table-stack-secondary" title={title(secondary)} className="truncate text-xs text-foreground-tertiary">{secondary}</span> : null}
      </div>
    </div>
  );
}

function StatusCell({ value, tone, label }: { value: string | null | undefined; tone: BadgeTone; label: ReactNode }) {
  if (value == null || value === "") return <span className="text-foreground-tertiary"><Empty /></span>;
  return (
    <Badge variant="soft" tone={tone} size="sm" data-slot="data-table-status">
      <span aria-hidden className="size-(--size-step-1-5) shrink-0 rounded-pill bg-current" />
      {label}
    </Badge>
  );
}

/** Column helper typed to Kit DataTable features, with the business-column presets. */
export type DataTableColumnHelper<TData extends RowData> = ReturnType<typeof createColumnHelper<DataTableFeatures, TData>> & {
  /** Right-aligned, tabular, never wrapping amount; `currency` may depend on the row. */
  money: (accessor: DeepKeys<TData> | ((row: TData) => unknown), options: DataTableMoneyOptions<TData>) => ColumnDefOf<TData>;
  /** Right-aligned tabular count or quantity, with an optional unit. */
  number: (accessor: DeepKeys<TData> | ((row: TData) => unknown), options: DataTableNumberOptions) => ColumnDefOf<TData>;
  /** A compact, locale-aware date that never wraps; date-only strings never shift a day. */
  date: (accessor: DeepKeys<TData> | ((row: TData) => unknown), options: DataTableDateOptions) => ColumnDefOf<TData>;
  /** An invoice number, SKU or other id: tabular or monospaced, never wrapping. */
  identifier: (accessor: DeepKeys<TData> | ((row: TData) => unknown), options: DataTableIdentifierOptions) => ColumnDefOf<TData>;
  /** A primary line with a quiet second line (and optional avatar) that truncates with a title instead of wrapping. */
  stack: (accessor: DeepKeys<TData> | ((row: TData) => unknown), options: DataTableStackOptions<TData>) => ColumnDefOf<TData>;
  /** A soft status pill with a dot; never wraps. */
  status: (accessor: DeepKeys<TData> | ((row: TData) => unknown), options: DataTableStatusOptions<TData>) => ColumnDefOf<TData>;
  /** A row-actions cell: end-aligned icon buttons with tooltips and/or an overflow menu. */
  actions: (options: DataTableActionsOptions<TData>) => ColumnDefOf<TData>;
};
type ColumnDefOf<TData extends RowData> = ColumnDef<DataTableFeatures, TData, any>;

/** Adds the business-column presets to a TanStack column helper. */
export function withColumnPresets<TData extends RowData>(base: ReturnType<typeof createColumnHelper<DataTableFeatures, TData>>): DataTableColumnHelper<TData> {
  type Accessor = DeepKeys<TData> | ((row: TData) => unknown);
  function column(
    accessor: Accessor,
    kind: DataTableColumnKind,
    options: DataTableColumnOptions,
    cell: (context: { value: unknown; row: TData }) => ReactNode,
    extra: Partial<DataTableColumnMeta> = {},
  ) {
    const meta: DataTableColumnMeta = {
      kind,
      ...(options.priority || options.hideBelow ? { priority: options.priority ?? priorityFor(options.hideBelow!) } : null),
      ...(options.minWidth ? { minWidth: options.minWidth } : null),
      ...(options.pin ? { pin: options.pin } : null),
      ...extra,
    };
    const definition = {
      ...(options.id ? { id: options.id } : null),
      header: options.header,
      enableSorting: options.enableSorting ?? false,
      meta,
      cell: (info: { getValue: () => unknown; row: { original: TData } }) => cell({ value: info.getValue(), row: info.row.original }),
    };
    return (base.accessor as (accessor: Accessor, column: unknown) => ColumnDefOf<TData>)(accessor, definition);
  }
  return {
    ...base,
    money: (accessor, options) => column(accessor, "money", options, ({ value, row }) => {
      const currency = typeof options.currency === "function" ? options.currency(row) : options.currency;
      return <Amount value={value == null || value === "" ? null : Number(value)} format={currency ? { style: "currency", currency } : undefined} minorUnits={Boolean(currency) && options.minorUnits} tone={options.tone} />;
    }),
    number: (accessor, options) => column(accessor, "number", options, ({ value }) => (
      <Amount value={value == null || value === "" ? null : Number(value)} unit={options.unit} format={options.maximumFractionDigits === undefined ? undefined : { maximumFractionDigits: options.maximumFractionDigits }} />
    )),
    date: (accessor, options) => column(accessor, "date", options, ({ value }) => <DateCell value={value} format={options.format} />),
    identifier: (accessor, options) => column(accessor, "identifier", options, ({ value }) => (
      value == null || value === "" ? <span className="text-foreground-tertiary"><Empty /></span> : <span className={cn("whitespace-nowrap", options.mono && "font-mono")}>{String(value)}</span>
    ), { mono: options.mono }),
    stack: (accessor, options) => column(accessor, "stack", options, ({ value, row }) => (
      <StackCell primary={options.primary ? options.primary(row) : (value as ReactNode)} secondary={options.secondary?.(row)} avatar={options.avatar} avatarSrc={options.avatarSrc?.(row)} nameForAvatar={typeof value === "string" ? value : undefined} />
    )),
    status: (accessor, options) => column(accessor, "status", options, ({ value, row }) => {
      const key = value == null ? "" : String(value);
      const tone = typeof options.tone === "function" ? options.tone(key, row) : options.tone?.[key] ?? "neutral";
      const label = typeof options.label === "function" ? options.label(key, row) : options.label?.[key] ?? key;
      return <StatusCell value={key} tone={tone} label={label} />;
    }),
    actions: (options) => base.display({
      id: options.id ?? "actions",
      header: () => <ActionsHeader text={options.header} />,
      enableSorting: false,
      meta: { kind: "actions", align: "end", ...(options.pin ? { pin: options.pin } : null), ...(options.priority || options.hideBelow ? { priority: options.priority ?? priorityFor(options.hideBelow!) } : null) } satisfies DataTableColumnMeta,
      cell: ({ row }) => <RowActions actions={options.actions?.(row.original)} menu={options.menu?.(row.original)} menuLabel={typeof options.menuLabel === "function" ? options.menuLabel(row.original) : options.menuLabel} reveal={options.reveal} />,
    }) as ColumnDefOf<TData>,
  };
}
