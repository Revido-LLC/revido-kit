"use client";

import { ChevronLeft, ChevronRight, X } from "lucide-react";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type ReactNode,
  type ReactElement,
} from "react";
import {
  Dialog as AriaDialog,
  Modal,
  ModalOverlay,
} from "react-aria-components";
import type { Complete, NeedsOpenHandler } from "../../lib/complete-props";
import { useControllableState } from "../../hooks/use-controllable-state";
import { cn } from "../../lib/cn";
import { createKitContext } from "../../lib/create-kit-context";
import { directionOf, useLocalDirection } from "../../lib/local-direction";
import { stillUntilReady } from "../../lib/overlay";
import { ModalPortalProvider } from "../../lib/modal-portal";
import { useKitMessages } from "../../providers/kit-messages";
import { Button } from "../button/button";
import { FocusTargets } from "../../lib/focus-targets";

/** One image in an {@link ImageViewer}: the source, its alternative text and an optional caption. */
export interface ImageViewerItem {
  src: string;
  alt: string;
  caption?: string;
}

interface ImageViewerContextValue {
  items: ImageViewerItem[];
  index: number;
  isOpen: boolean;
  openAt: (index: number) => void;
  close: () => void;
  previous: () => void;
  next: () => void;
}

const [ImageViewerProvider, useImageViewer] = createKitContext<ImageViewerContextValue>("ImageViewer");

export interface ImageViewerProps {
  /** Images shown in the lightbox, in order. */
  items: ImageViewerItem[];
  /** Controlled current image. Omit with `defaultIndex` to let the viewer keep it. */
  index?: number;
  /** Initial image while uncontrolled. @default 0 */
  defaultIndex?: number;
  /** Called with the new image index after navigation or a trigger press. */
  onIndexChange?: (index: number) => void;
  /** Controlled open state. */
  isOpen?: boolean;
  /** Initial open state while uncontrolled. */
  defaultOpen?: boolean;
  /** Called when the lightbox opens or closes. */
  onOpenChange?: (isOpen: boolean) => void;
  /** Content around the lightbox, usually {@link ImageViewerTrigger} buttons. */
  children?: ReactNode;
  className?: string;
}

/**
 * Full-screen image lightbox for a set of images. Trigger buttons open it at a
 * chosen image; ← and → move between images with wrap-around (in right-to-left
 * text ← is the next one, as on the buttons), Escape or the close button
 * dismisses it, and focus returns to the trigger.
 *
 * Use for photo galleries, attachment previews and evidence in a review. For a
 * single file of any type use FilePreview; for a thumbnail row use AttachmentList.
 */
export function ImageViewer<P extends ImageViewerProps>(props: Complete<P, ImageViewerProps, NeedsOpenHandler<P>>): ReactElement | null;
export function ImageViewer({
  items,
  index: indexProp,
  defaultIndex = 0,
  onIndexChange,
  isOpen: isOpenProp,
  defaultOpen,
  onOpenChange,
  children,
  className,
}: ImageViewerProps) {
  const [index, setIndex] = useControllableState({
    value: indexProp,
    defaultValue: defaultIndex,
    onChange: onIndexChange,
  });
  const [isOpen, setOpen] = useControllableState({
    value: isOpenProp,
    defaultValue: defaultOpen ?? false,
    onChange: onOpenChange,
  });
  const [portalHost, setPortalHost] = useState<Element | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const { dir } = useLocalDirection(rootRef, isOpen);
  const count = items.length;
  // A controlled index can point past a shorter list: display and navigate from the valid range.
  const currentIndex = count ? Math.min(Math.max(index, 0), count - 1) : 0;

  const openAt = useCallback(
    (nextIndex: number) => {
      if (count) setIndex(Math.min(Math.max(nextIndex, 0), count - 1));
      setOpen(true);
    },
    [count, setIndex, setOpen],
  );
  const close = useCallback(() => setOpen(false), [setOpen]);
  const next = useCallback(() => {
    if (count > 1) setIndex((current) => (current + 1) % count);
  }, [count, setIndex]);
  const previous = useCallback(() => {
    if (count > 1) setIndex((current) => (current - 1 + count) % count);
  }, [count, setIndex]);

  const value = useMemo(
    () => ({ items, index: currentIndex, isOpen, openAt, close, previous, next }),
    [items, currentIndex, isOpen, openAt, close, previous, next],
  );
  const current = items[currentIndex];
  const t = useKitMessages();

  // Arrow keys belong to the viewer while it is open, wherever focus sits inside it.
  // Escape is left to React Aria's ModalOverlay dismissal.
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented) return;
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      event.preventDefault();
      // The next image is where the text goes, as the buttons show.
      if ((event.key === "ArrowRight") === (directionOf(rootRef.current) !== "rtl")) next();
      else previous();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isOpen, next, previous]);

  return (
    <ImageViewerProvider value={value}>
      <div ref={rootRef} data-slot="image-viewer" className={cn("contents", className)}>
        {children}
        <ModalOverlay
          isOpen={isOpen}
          onOpenChange={setOpen}
          isDismissable
          data-slot="image-viewer-overlay"
          className={cn(
            "pointer-events-auto fixed inset-0 z-modal flex items-center justify-center overflow-y-auto overscroll-contain bg-overlay px-4",
            "screen-insets pt-[max(1rem,var(--safe-top))] pb-[max(1rem,var(--safe-bottom))]",
            // Same motion as Dialog; a closing viewer lets every click through.
            "transition-opacity duration-(--duration-base) ease-standard entering:opacity-0 motion-reduce:transition-none",
            "exiting:pointer-events-none exiting:opacity-0 exiting:duration-(--duration-fast)",
            stillUntilReady,
          )}
        >
          <Modal
            ref={setPortalHost}
            className={cn(
              "pointer-events-auto relative z-modal flex max-h-full w-full max-w-(--dialog-width-xl) justify-center outline-none",
              "transition-[scale] duration-(--duration-base) ease-emphasized entering:scale-95 motion-reduce:transition-none",
              "exiting:pointer-events-none exiting:scale-95 exiting:duration-(--duration-fast)",
              stillUntilReady,
            )}
          >
            <FocusTargets panel={portalHost} />
            <ModalPortalProvider panel={portalHost}>
              <AriaDialog
                aria-label={t("Image")}
                dir={dir}
                // React Aria filters an `aria-modal` prop, so set it on the element (same as Sheet).
                ref={(element) => element?.setAttribute("aria-modal", "true")}
                data-slot="image-viewer-dialog"
                className="flex max-h-full w-full min-w-0 flex-col gap-3 overflow-hidden rounded-dialog border border-border bg-background-dialog p-3 text-popover-foreground shadow-dialog outline-none"
              >
                <div className="flex items-center justify-between gap-2">
                  <ImageViewerCounter className="text-xs text-foreground-secondary" />
                  <Button variant="quiet" size="icon-sm" aria-label={t("Close")} onPress={close}>
                    <X aria-hidden />
                  </Button>
                </div>
                <div className="flex min-h-0 flex-1 items-center gap-2">
                  <Button
                    variant="secondary"
                    size="icon"
                    aria-label={t("Previous")}
                    onPress={previous}
                    disabled={count < 2}
                  >
                    <ChevronLeft aria-hidden className="rtl:rotate-180 [&:dir(ltr)]:rotate-0" />
                  </Button>
                  <div className="flex min-h-0 min-w-0 flex-1 items-center justify-center overflow-hidden">
                    {current ? (
                      <img
                        src={current.src}
                        alt={current.alt}
                        draggable={false}
                        className="max-h-full max-w-full rounded-control object-contain"
                      />
                    ) : null}
                  </div>
                  <Button
                    variant="secondary"
                    size="icon"
                    aria-label={t("Next")}
                    onPress={next}
                    disabled={count < 2}
                  >
                    <ChevronRight aria-hidden className="rtl:rotate-180 [&:dir(ltr)]:rotate-0" />
                  </Button>
                </div>
                {current?.caption ? (
                  <p className="m-0 text-center text-xs text-foreground-tertiary">{current.caption}</p>
                ) : null}
              </AriaDialog>
            </ModalPortalProvider>
          </Modal>
        </ModalOverlay>
      </div>
    </ImageViewerProvider>
  );
}

export interface ImageViewerTriggerProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "type"> {
  /** Image to open at. @default 0 */
  index?: number;
}

/**
 * A semantic button that opens the surrounding {@link ImageViewer}, optionally
 * at a specific image (`index`). Style the thumbnail yourself through
 * `className`; the button carries no visual surface of its own.
 */
export function ImageViewerTrigger({ index = 0, className, onClick, children, ...props }: ImageViewerTriggerProps) {
  const viewer = useImageViewer("ImageViewerTrigger");
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      aria-expanded={viewer.isOpen}
      data-slot="image-viewer-trigger"
      className={cn(
        "cursor-pointer rounded-control outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className,
      )}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) viewer.openAt(index);
      }}
      {...props}
    >
      {children}
    </button>
  );
}

export interface ImageViewerCounterProps extends HTMLAttributes<HTMLSpanElement> {}

/**
 * The position of the current image ("2 / 3"). Rendered inside the lightbox;
 * place it anywhere in the surrounding {@link ImageViewer} tree to show it
 * elsewhere too.
 */
export function ImageViewerCounter({ className, ...props }: ImageViewerCounterProps) {
  const { index, items } = useImageViewer("ImageViewerCounter");
  return (
    <span
      data-slot="image-viewer-counter"
      aria-live="polite"
      className={cn("tabular-nums", className)}
      {...props}
    >
      {items.length ? `${index + 1} / ${items.length}` : "0 / 0"}
    </span>
  );
}
