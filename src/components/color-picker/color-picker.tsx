"use client";

import { useKitMessages } from "../../providers/kit-messages";
import { useState, type Ref } from "react";
import {
  ColorArea, ColorField, ColorPicker as AriaColorPicker, ColorSlider, ColorSwatch,
  ColorSwatchPicker, ColorSwatchPickerItem, ColorThumb, Input as AriaInput,
  parseColor, SliderTrack, type Color,
} from "react-aria-components";
import { cn } from "../../lib/cn";
import { controlVariants, touchTarget, touchTargetBlock, type ControlSize, type ControlVariant } from "../../lib/control-styles";
import { Button } from "../button/button";
import { inputStyles, singleLineStyles } from "../input/input";
import { Label } from "../label/label";
import { Popover, PopoverTrigger } from "../popover/popover";

export interface ColorPickerProps {
  /** Current color as a hex string. */
  value: string;
  /** Called with an uppercase six-digit hex string when a color is picked. */
  onChange: (hex: string) => void;
  /** Accessible name for the swatch trigger and its popover, or for the group of controls with `inline`. */
  "aria-label": string;
  /** Optional hex colors offered as quick picks under the other controls. */
  presets?: string[];
  /**
   * Shows the controls in the page itself, without a button and a popover, such as in a settings panel, as wide as its place. `size`,
   * `variant`, `onOpenChange` and `ref` are about the button and do nothing then.
   */
  inline?: boolean;
  /** Classes for the swatch trigger, or for the group of controls with `inline`. */
  className?: string;
  /** Disables the swatch trigger, or the controls with `inline`. */
  isDisabled?: boolean;
  /** Control size for the color picker; choose a compact size in dense layouts or a larger size for touch targets. */
  size?: ControlSize;
  /** Visual treatment for the color picker; choose the variant that matches its context and emphasis. */
  variant?: ControlVariant;
  /** Called when the popover opens or closes, for example to return focus to the content being edited. */
  onOpenChange?: (isOpen: boolean) => void;
  ref?: Ref<HTMLButtonElement>;
}

const thumbStyles = cn(
  "size-(--size-step-4) rounded-pill border-2 border-background-raised shadow-card",
  "outline-none focus-visible:ring-2 focus-visible:ring-ring",
);

/** The controls themselves, in the popover or in the page. They read the color from the React Aria picker around them. */
function ColorPickerPanel({ presets, isDisabled }: Pick<ColorPickerProps, "presets" | "isDisabled">) {
  const t = useKitMessages();
  return (
    <div className="flex flex-col gap-3">
      <ColorArea
        aria-label={t("Saturation and brightness")}
        colorSpace="hsb"
        xChannel="saturation"
        yChannel="brightness"
        isDisabled={isDisabled}
        className="relative h-(--size-step-40) w-full touch-none rounded-control border border-input forced-data"
      >
        <ColorThumb className={thumbStyles} />
      </ColorArea>
      <ColorSlider colorSpace="hsb" channel="hue" isDisabled={isDisabled} className="flex flex-col gap-2">
        <Label>{t("Hue")}</Label>
        <SliderTrack className={cn("relative h-(--size-step-4) w-full rounded-pill border border-input forced-data", touchTargetBlock)}>
          <ColorThumb className={cn(thumbStyles, "top-1/2")} />
        </SliderTrack>
      </ColorSlider>
      <ColorField isDisabled={isDisabled} className="flex flex-col gap-1.5">
        <Label>{t("Hex")}</Label>
        <AriaInput className={cn(inputStyles, singleLineStyles)} />
      </ColorField>
      {/* Apart enough on touch screens that the 44px around each one reach no neighbour. */}
      {presets?.length ? (
        <ColorSwatchPicker aria-label={t("Preset colors")} className="flex flex-wrap gap-2 pointer-coarse:gap-5">
          {presets.map((preset) => (
            <ColorSwatchPickerItem
              key={preset}
              color={preset}
              isDisabled={isDisabled}
              aria-label={t("Use {color}", { color: preset })}
              className={cn("relative size-(--size-step-6) cursor-pointer rounded-control border border-input p-0.5 outline-none selected:border-ring selected:ring-2 selected:ring-ring focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed", touchTarget)}
            >
              <ColorSwatch className="size-full rounded-control forced-data" />
            </ColorSwatchPickerItem>
          ))}
        </ColorSwatchPicker>
      ) : null}
    </div>
  );
}

/**
 * Swatch control opening a saturation/brightness area, hue slider, hex field
 * and optional presets. Use for choosing an arbitrary color in a theme or
 * appearance editor; use Select for named categories and Badge for status.
 *
 * Enter / Space opens, arrow keys adjust color channels, and Escape closes.
 * `inline` shows the same controls in the page, for a panel that is about the color.
 *
 * The controlled API accepts and emits hex strings; React Aria supplies the
 * color descriptions and keyboard behavior for each channel.
 */
export function ColorPicker({ value, onChange, "aria-label": ariaLabel, presets, className, isDisabled, size = "md", variant = "default", onOpenChange, inline = false, ref }: ColorPickerProps) {
  const parsed = parseColor(value).toFormat("hsb");
  const [channels, setChannels] = useState(parsed);
  // Hex cannot represent hue at zero saturation/brightness. Retain those
  // channels when the parent's hex matches, while honoring external changes.
  const color = channels.toString("hex") === parsed.toString("hex") ? channels : parsed;

  const change = (next: Color) => {
    setChannels(next.toFormat("hsb"));
    onChange(next.toString("hex").toUpperCase());
  };

  if (inline) {
    return (
      <div role="group" aria-label={ariaLabel} data-slot="color-picker" data-disabled={isDisabled || undefined} className={cn("data-disabled:opacity-50", className)}>
        <AriaColorPicker value={color} onChange={change}>
          <ColorPickerPanel presets={presets} isDisabled={isDisabled} />
        </AriaColorPicker>
      </div>
    );
  }

  return (
    <div data-slot="color-picker" className="inline-flex">
      <AriaColorPicker value={color} onChange={change}>
        <PopoverTrigger onOpenChange={onOpenChange}>
          <Button
            ref={ref}
            aria-label={ariaLabel}
            disabled={isDisabled}
            variant={variant === "ghost" ? "ghost" : "outline"}
            size={size === "sm" || size === "compact" ? "icon-sm" : size === "lg" ? "icon-lg" : "icon"}
            className={cn(controlVariants({ size, variant }), "p-0", className)}
          >
            {/* Rounded itself: cutting it off at the trigger would cut off the area to press on touch screens too. */}
            <ColorSwatch aria-hidden className="size-full rounded-[inherit] forced-data" />
          </Button>
          <Popover aria-label={ariaLabel} size="xs">
            <ColorPickerPanel presets={presets} />
          </Popover>
        </PopoverTrigger>
      </AriaColorPicker>
    </div>
  );
}
