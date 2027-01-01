"use client";

import { useContext } from "react";
import { OverlayTriggerStateContext, Popover, PopoverContext, useSlottedContext, type PopoverProps } from "react-aria-components";
import { useLocalDirection } from "./local-direction";
import { kitLayerStyle, useOverlayPlacement } from "./overlay";

/**
 * React Aria's Popover as every Kit layer uses it: it opens in the modal it belongs to, leaves the stacking to the Kit
 * layers, and reads in the direction of the part of the page that it opens from. It has no look of its own.
 * @internal
 */
export function LayerPopover({ placement, render, ...props }: PopoverProps) {
  const placementProps = useOverlayPlacement();
  const trigger = useSlottedContext(PopoverContext, props.slot);
  const state = useContext(OverlayTriggerStateContext);
  const isOpen = props.isOpen ?? state?.isOpen ?? props.defaultOpen ?? false;
  const { dir, place } = useLocalDirection(props.triggerRef ?? trigger?.triggerRef, isOpen);
  return (
    <Popover
      {...placementProps}
      style={kitLayerStyle}
      {...props}
      placement={place(placement ?? trigger?.placement)}
      // React Aria sets `dir` from the language and ignores a `dir` prop.
      render={dir ? (dom, values) => render ? render({ ...dom, dir }, values) : <div {...dom} dir={dir} /> : render}
    />
  );
}
