"use client";

import { useKitMessages } from "../../providers/kit-messages";
import { useState, type Ref } from "react";
import {
  ColorArea, ColorField, ColorPicker as AriaColorPicker, ColorSlider, ColorSwatch,
  ColorSwatchPicker, ColorSwatchPickerItem, ColorThumb, Input as AriaInput,
  parseColor, SliderTrack,
} from "react-aria-components";
import { cn } from "../../lib/cn";
import { controlVariants, type ControlSize, type ControlVariant } from "../../lib/control-styles";
import { Button } from "../button/button";
import { inputStyles, singleLineStyles } from "../input/input";
import { Label } from "../label/label";
import { Popover, PopoverTrigger } from "../popover/popover";

export interface ColorPickerProps {
  /** Current color as a hex string. */
  value: string;
  /** Called with an uppercase six-digit hex string when a color is picked. */
  onChange: (hex: string) => void;
  /** Accessible name for the swatch trigger and its popover. */
  "aria-label": string;
  /** Optional hex colors offered as quick picks inside the popover. */
  presets?: string[];
  /** Classes for the swatch trigger. */
  className?: string;
  /** Disables the swatch trigger. */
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

/**
 * Swatch control opening a saturation/brightness area, hue slider, hex field
 * and optional presets. Use for choosing an arbitrary color in a theme or
 * appearance editor; use Select for named categories and Badge for status.
 *
 * Enter / Space opens, arrow keys adjust color channels, and Escape closes.
 * The controlled API accepts and emits hex strings; React Aria supplies the
 * color descriptions and keyboard behavior for each channel.
 */
export function ColorPicker({ value, onChange, "aria-label": ariaLabel, presets, className, isDisabled, size = "md", variant = "default", onOpenChange, ref }: ColorPickerProps) {
  const t = useKitMessages();
  const parsed = parseColor(value).toFormat("hsb");
  const [channels, setChannels] = useState(parsed);
  // Hex cannot represent hue at zero saturation/brightness. Retain those
  // channels when the parent's hex matches, while honoring external changes.
  const color = channels.toString("hex") === parsed.toString("hex") ? channels : parsed;

  return (
    <div data-slot="color-picker" className="inline-flex">
      <AriaColorPicker value={color} onChange={(next) => {
        setChannels(next.toFormat("hsb"));
        onChange(next.toString("hex").toUpperCase());
      }}>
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
            <div className="flex flex-col gap-3">
              <ColorArea
                aria-label={t("Saturation and brightness")}
                colorSpace="hsb"
                xChannel="saturation"
                yChannel="brightness"
                className="relative h-(--size-step-40) w-full touch-none rounded-control border border-input forced-data"
              >
                <ColorThumb className={thumbStyles} />
              </ColorArea>
              <ColorSlider colorSpace="hsb" channel="hue" className="flex flex-col gap-2">
                <Label>{t("Hue")}</Label>
                <SliderTrack className="relative h-(--size-step-4) w-full rounded-pill border border-input forced-data">
                  <ColorThumb className={cn(thumbStyles, "top-1/2")} />
                </SliderTrack>
              </ColorSlider>
              <ColorField className="flex flex-col gap-1.5">
                <Label>{t("Hex")}</Label>
                <AriaInput className={cn(inputStyles, singleLineStyles)} />
              </ColorField>
              {presets?.length ? (
                <ColorSwatchPicker aria-label={t("Preset colors")} className="flex flex-wrap gap-2">
                  {presets.map((preset) => (
                    <ColorSwatchPickerItem
                      key={preset}
                      color={preset}
                      aria-label={t("Use {color}", { color: preset })}
                      className="size-(--size-step-6) cursor-pointer rounded-control border border-input p-0.5 outline-none selected:border-ring selected:ring-2 selected:ring-ring focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <ColorSwatch className="size-full rounded-control" />
                    </ColorSwatchPickerItem>
                  ))}
                </ColorSwatchPicker>
              ) : null}
          </div>
        </Popover>
      </PopoverTrigger>
    </AriaColorPicker>
    </div>
  );
}
