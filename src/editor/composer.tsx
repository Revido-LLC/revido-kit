"use client";

import { useMemo, useRef, useSyncExternalStore, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { Editor } from "./editor";
import { composerHeightStore } from "./composer-height";
import type { EditorProps } from "./types";
/** Bordered comment editor with a footer and persisted 64–480px resize, without a format row. */
export function EditorComposer({
  footer,
  storageKey,
  minHeight = 64,
  maxHeight = 480,
  className,
  ...props
}: EditorProps & {
  footer?: { left?: ReactNode; right?: ReactNode };
  storageKey?: string;
  minHeight?: number;
  maxHeight?: number;
}) {
  const min = Number.isFinite(minHeight) ? Math.max(16, minHeight) : 64;
  const max = Number.isFinite(maxHeight)
    ? Math.max(min, maxHeight)
    : Math.max(min, 480);
  const clamp = (value: number) => Math.min(max, Math.max(min, value));
  const store = useMemo(
    () => composerHeightStore(storageKey, min, max),
    [storageKey, min, max]
  );
  const height = useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    store.getServerSnapshot
  );
  const drag = useRef<{ y: number; height: number } | null>(null);
  const resize = store.resize;
  return (
    <div
      data-slot="editor-composer"
      className={cn(
        "overflow-hidden rounded-card border border-border bg-background-raised",
        className
      )}
    >
      <div
        className="overflow-y-auto p-3 scrollbar-subtle"
        style={{ height: clamp(height) }}
      >
        <Editor
          {...props}
          variant="composer"
          className="rounded-none border-0 bg-transparent p-0 [&_.tiptap]:min-h-8"
        />
      </div>
      {footer ? (
        <div
          data-slot="editor-composer-footer"
          className="flex items-center justify-between gap-3 px-3 pb-2"
        >
          <div className="flex min-w-0 items-center gap-2">{footer.left}</div>
          <div className="ml-auto flex shrink-0 items-center justify-end gap-2">
            {footer.right}
          </div>
        </div>
      ) : null}
      <div
        role="separator"
        aria-label="Resize composer"
        aria-orientation="horizontal"
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={clamp(height)}
        tabIndex={0}
        className="flex h-3 touch-none cursor-row-resize items-center justify-center outline-none focus-visible:ring-3 focus-visible:ring-ring/35"
        onKeyDown={(event) => {
          const next =
            event.key === "ArrowDown"
              ? height + 16
              : event.key === "ArrowUp"
              ? height - 16
              : event.key === "Home"
              ? min
              : event.key === "End"
              ? max
              : null;
          if (next !== null) {
            event.preventDefault();
            resize(next);
          }
        }}
        onPointerDown={(event) => {
          drag.current = { y: event.clientY, height };
          event.currentTarget.setPointerCapture?.(event.pointerId);
        }}
        onPointerMove={(event) => {
          if (drag.current)
            resize(drag.current.height + event.clientY - drag.current.y);
        }}
        onPointerUp={() => {
          drag.current = null;
        }}
        onPointerCancel={() => {
          drag.current = null;
        }}
      >
        <span aria-hidden className="h-0.5 w-6 rounded-pill bg-border" />
      </div>
    </div>
  );
}
