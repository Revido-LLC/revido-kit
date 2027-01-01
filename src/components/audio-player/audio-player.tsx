"use client";

import { CircleAlert, Download, Pause, Play, RotateCw } from "lucide-react";
import { useRef, useState, type CSSProperties, type HTMLAttributes, type KeyboardEvent, type PointerEvent, type ReactNode, type Ref } from "react";
import { useFocusRing, useLocale } from "react-aria";
import { cn } from "../../lib/cn";
import { cachedNumberFormat } from "../../lib/intl-formatters";
import { directionOf } from "../../lib/local-direction";
import { useKitMessages } from "../../providers/kit-messages";
import { Button } from "../button/button";
import { Icon } from "../icon/icon";
import { Spinner } from "../spinner/spinner";
import { playedShare, useAudio, type AudioEvents } from "./use-audio";
import { Waveform } from "./waveform";

const SPEEDS = [1, 1.5, 2] as const;

export interface AudioPlayerProps extends Omit<HTMLAttributes<HTMLDivElement>, "children" | keyof AudioEvents>, AudioEvents {
  ref?: Ref<HTMLDivElement>;
  /** Address of the recording. A new address is a new recording, unless `recordingId` says otherwise. The server must accept range requests, or a browser can only play from the start. Without it the player says that the audio is unavailable. */
  src?: string;
  /** Your own id of the recording, for addresses that change, such as signed links that expire. A new `src` with the same id does not interrupt the sound: it waits until the old one is no longer in use. When the old one has just failed, for example because you renew it in `onError`, the sound continues where it was; when the new one fails too, it waits for a press. */
  recordingId?: string;
  /** Accessible name, for example "Voice message from Jan". Defaults to `name`, then "Audio". */
  label?: string;
  /** File name, used for the download. */
  name?: string;
  /** Length in seconds, when you know it. Shown before the file is loaded; the file's own length replaces it. */
  duration?: number;
  /** Loudness from start to end, in any scale and number: draws the real waveform. `readAudioWave` measures it. Without it the track is even. */
  peaks?: readonly number[];
  /** What the browser may load before the first press. Keep "none" in a list or chat: browsers stop loading after some dozens of players on one page. @default "none" */
  preload?: "none" | "metadata" | "auto";
  /** Shows a download button that opens this address. Browsers save a file of another site only when its server says `Content-Disposition: attachment`; without that it opens in a new tab. */
  downloadHref?: string;
  /** Shows a download button that calls this. */
  onDownload?: () => void;
  /** Content below the player, such as a transcript or a button that asks for one. */
  children?: ReactNode;
  /** The sound started, from this player or a media key. */
  onPlay?: () => void;
  /** The sound was paused before its end. */
  onPause?: () => void;
  /** The sound played to its end. */
  onEnded?: () => void;
  /** The file could not be loaded or played. The player shows this and offers another try. The place to renew an expired address, see `recordingId`. */
  onError?: () => void;
}

/** 0:07, 12:30 or 1:02:03, in the digits of the locale. */
function clock(seconds: number, locale: string) {
  const whole = Math.floor(seconds);
  const plain = cachedNumberFormat(locale, { useGrouping: false });
  const padded = cachedNumberFormat(locale, { useGrouping: false, minimumIntegerDigits: 2 });
  const hours = Math.floor(whole / 3600);
  const minutes = Math.floor((whole % 3600) / 60);
  return hours ? `${plain.format(hours)}:${padded.format(minutes)}:${padded.format(whole % 60)}` : `${plain.format(minutes)}:${padded.format(whole % 60)}`;
}

/** The same time in words: "1 minute 7 seconds". */
function spokenTime(seconds: number, locale: string) {
  const whole = Math.floor(seconds);
  const parts = [["hour", Math.floor(whole / 3600)], ["minute", Math.floor((whole % 3600) / 60)], ["second", whole % 60]] as const;
  const unit = (name: string, value: number) => cachedNumberFormat(locale, { style: "unit", unit: name, unitDisplay: "long" }).format(value);
  return parts.filter(([, value]) => value > 0).map(([name, value]) => unit(name, value)).join(" ") || unit("second", 0);
}

interface SeekTrackProps {
  trackRef: Ref<HTMLDivElement>;
  peaks?: readonly number[];
  position: number;
  duration?: number;
  isPlaying: boolean;
  isDisabled: boolean;
  isDimmed: boolean;
  /** The place under the finger while it drags, `undefined` when it is let go or taken over by a scroll. */
  onScrub: (seconds: number | undefined) => void;
  onSeek: (seconds: number) => void;
}

/**
 * The waveform as a slider. A real range input carries the keyboard and screen reader; the pointer is handled here,
 * because a finger that scrolls the page over the track must not move the sound.
 */
function SeekTrack({ trackRef, peaks, position, duration = 0, isPlaying, isDisabled, isDimmed, onScrub, onSeek }: SeekTrackProps) {
  const t = useKitMessages();
  const { locale } = useLocale();
  const { focusProps, isFocusVisible } = useFocusRing();
  const inputRef = useRef<HTMLInputElement>(null);
  const pointer = useRef<{ id: number; x: number; y: number; isScrubbing: boolean } | undefined>(undefined);
  // A screen reader says every change of the slider it is on. While the sound plays it only hears its own moves.
  const [told, setTold] = useState(position);
  if (!isPlaying && told !== position) setTold(position);
  const seek = (seconds: number) => {
    const next = Math.min(duration, Math.max(0, seconds));
    setTold(next);
    onSeek(next);
  };
  const jump = (event: KeyboardEvent<HTMLInputElement>) => {
    const isForward = directionOf(event.currentTarget) === "rtl" ? "ArrowLeft" : "ArrowRight";
    if (!event.key.startsWith("Arrow") || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    seek(position + (event.key === isForward || event.key === "ArrowUp" ? 1 : -1) * (duration > 60 ? 5 : 1));
  };
  const last = Math.max(1, Math.round(duration));
  const placeOf = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    // direction-exception: a pointer has only physical coordinates
    const share = box.width ? Math.min(1, Math.max(0, (event.clientX - box.left) / box.width)) : 0;
    return duration * (directionOf(event.currentTarget) === "rtl" ? 1 - share : share);
  };
  const release = (event: PointerEvent<HTMLDivElement>, isSeek: boolean) => {
    const start = pointer.current;
    if (start?.id !== event.pointerId) return;
    pointer.current = undefined;
    onScrub(undefined);
    // A finger that went up or down wanted to scroll, also where nothing can.
    if (isSeek && (start.isScrubbing || Math.abs(event.clientY - start.y) < 10)) seek(placeOf(event));
  };
  return (
    <div
      ref={trackRef}
      data-slot="audio-player-track"
      data-disabled={isDisabled || undefined}
      style={{ "--played": playedShare(position, duration) } as CSSProperties}
      className={cn(
        "group/track relative h-(--size-step-6) min-w-0 touch-pan-y select-none",
        // position-exception: invisible touch area; the time below it is not a control
        "pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:-inset-y-2.5",
        !isDisabled && "cursor-pointer",
        isDimmed && "opacity-60",
      )}
      onPointerDown={isDisabled ? undefined : (event) => {
        if (event.button !== 0 || pointer.current !== undefined) return;
        const isScrubbing = event.pointerType !== "touch";
        pointer.current = { id: event.pointerId, x: event.clientX, y: event.clientY, isScrubbing };
        event.currentTarget.setPointerCapture?.(event.pointerId);
        inputRef.current?.focus({ preventScroll: true });
        // A finger may be about to scroll: wait until it moves along the track or is lifted.
        if (isScrubbing) onScrub(placeOf(event));
      }}
      onMouseDown={(event) => event.preventDefault()}
      onPointerMove={(event) => {
        const start = pointer.current;
        if (start?.id !== event.pointerId) return;
        const along = Math.abs(event.clientX - start.x);
        if (along > 6 && along > Math.abs(event.clientY - start.y)) start.isScrubbing = true;
        if (start.isScrubbing) onScrub(placeOf(event));
      }}
      onPointerUp={(event) => release(event, true)}
      onPointerCancel={(event) => release(event, false)}
      onLostPointerCapture={(event) => release(event, false)}
    >
      <Waveform peaks={peaks} />
      <input
        {...focusProps}
        ref={inputRef}
        type="range"
        aria-label={t("Playback position")}
        aria-valuetext={duration ? t("{current} of {total}", { current: spokenTime(told, locale), total: spokenTime(last, locale) }) : undefined}
        min={0}
        max={last}
        step={1}
        value={Math.round(told)}
        disabled={isDisabled}
        onFocus={(event) => { setTold(position); focusProps.onFocus?.(event); }}
        onKeyDown={jump}
        onChange={(event) => {
          // The slider may stand where the sound was, so a step counts from where the sound is.
          const value = Number(event.target.value);
          seek(value === 0 ? 0 : value === last ? duration : position + value - Math.round(told));
        }}
        className={
          // position-exception: the input covers the track it stands for, so a screen reader finds it by touch
          "pointer-events-none absolute inset-0 size-full opacity-0"
        }
      />
      <span
        aria-hidden="true"
        className={
          // position-exception: the playhead stands on the played part of the track
          "pointer-events-none absolute inset-y-0 start-(--played) flex w-0 items-center justify-center"
        }
      >
        <span
          data-slot="audio-player-playhead"
          className={cn(
            "h-full w-(--size-step-1) shrink-0 rounded-pill bg-primary-text forced-on transition-opacity duration-(--duration-fast) ease-standard motion-reduce:transition-none",
            position > 0 ? "opacity-100" : "opacity-0 group-hover/track:opacity-100 group-focus-within/track:opacity-100 group-data-disabled/track:opacity-0",
            isFocusVisible && "ring-2 ring-ring ring-offset-2 ring-offset-background",
          )}
        />
      </span>
    </div>
  );
}

/**
 * Plays one recording, in the familiar form of a voice message: play and pause, a waveform to press or drag, the time,
 * the speed and a quiet download. It takes the colors of what it stands on, such as a sent or received chat bubble, and
 * fits from about 200px wide, below about 230px in two rows. Nothing is loaded before the first press, and starting one
 * pauses every other player on the page. It gives way itself to any other sound of an `<audio>` or `<video>` element on
 * the page that is not muted.
 *
 * Use for voice messages, call recordings and other single sounds; in a chat, an attachment of kind `audio` with a
 * `src` shows it. Not for video, playlists or a sound that starts by itself.
 */
export function AudioPlayer({ src: givenSrc, recordingId, label, name, duration: knownDuration, peaks, preload = "none", downloadHref, onDownload, children, onPlay, onPause, onEnded, onError, className, ref, ...props }: AudioPlayerProps) {
  const t = useKitMessages();
  const { locale } = useLocale();
  const trackRef = useRef<HTMLDivElement>(null);
  const [scrub, setScrub] = useState<number>();
  const { src, audioRef, audioProps, isPlaying, isWaiting, hasFailed, position, duration, rate, play, pause, seek, changeRate } = useAudio({ src: givenSrc, recordingId, duration: knownDuration, trackRef, onPlay, onPause, onEnded, onError });
  const shown = scrub ?? position;
  const problem = !src ? t("Audio unavailable") : hasFailed ? t("Can't be played") : undefined;
  const speed = cachedNumberFormat(locale, { maximumFractionDigits: 2 }).format(rate);
  // A recording of a moment still has a length.
  const total = duration === undefined ? undefined : clock(Math.max(1, Math.round(duration)), locale);
  // Before the first press only the length means something; a length nobody knows is not zero.
  const hasStarted = shown > 0 || isPlaying;
  const downloadLabel = name ? t("Download {name}", { name }) : t("Download");
  const downloadProps = { variant: "quiet", size: "icon-sm", "aria-label": downloadLabel, onPress: onDownload } as const;

  return (
    <div
      role="group"
      aria-label={label ?? name ?? t("Audio")}
      {...props}
      ref={ref}
      data-slot="audio-player"
      data-state={!src ? "unavailable" : hasFailed ? "failed" : isWaiting ? "loading" : isPlaying ? "playing" : position > 0 ? "paused" : "idle"}
      className={cn("flex min-w-0 flex-col gap-2 text-foreground pointer-coarse:gap-3", className)}
    >
      <audio {...audioProps} ref={audioRef} src={src} preload={preload} hidden />
      <div className="flex min-w-0 flex-wrap items-center justify-end gap-x-3 gap-y-1">
        <div className="flex min-w-0 grow basis-(--size-step-32) items-center gap-3">
          <Button
            size="icon-lg"
            shape="pill"
            disabled={!src}
            aria-label={hasFailed ? t("Try again") : isPlaying ? t("Pause") : t("Play")}
            aria-busy={isWaiting || undefined}
            onPress={isPlaying ? pause : play}
          >
            {isWaiting ? <Spinner size="md" label="" /> : <Icon as={hasFailed ? RotateCw : isPlaying ? Pause : Play} tone="inherit" className={hasFailed ? undefined : "fill-current"} />}
          </Button>
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <SeekTrack
              trackRef={trackRef}
              peaks={peaks}
              position={shown}
              duration={duration}
              isPlaying={isPlaying}
              isDisabled={Boolean(problem) || !duration}
              isDimmed={Boolean(problem)}
              onScrub={(seconds) => {
                if (trackRef.current) { if (seconds === undefined) delete trackRef.current.dataset.scrubbing; else trackRef.current.dataset.scrubbing = ""; }
                setScrub(seconds);
              }}
              onSeek={seek}
            />
            <div className="flex min-h-(--size-step-4) min-w-0 items-center text-2xs leading-4">
              {/* Always there, so a screen reader hears a problem the moment it is written. */}
              <span role="status" className="flex min-w-0 items-start gap-1">
                {problem ? <><span className="flex h-(--size-step-4) items-center"><Icon as={CircleAlert} size="xs" tone="inherit" /></span><span className="min-w-0 wrap-anywhere">{problem}</span></> : null}
              </span>
              {problem ? null : <span data-slot="audio-player-time" className="flex h-(--size-step-4) min-w-0 flex-wrap overflow-hidden whitespace-pre tabular-nums text-foreground-secondary">
                {/* In a very narrow place the total falls on the second line, which is not shown. */}
                <span>{hasStarted ? clock(shown, locale) : total ?? "–:––"}</span>
                {hasStarted && total ? <span>{` / ${total}`}</span> : null}
              </span>}
            </div>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1 pointer-coarse:gap-4">
          {problem ? null : <Button variant="secondary" size="xs" shape="pill" aria-label={t("Speed {speed}×", { speed })} onPress={() => changeRate(SPEEDS[(SPEEDS.indexOf(rate as (typeof SPEEDS)[number]) + 1) % SPEEDS.length]!)} className="w-(--size-step-10) px-0 tabular-nums">
            {speed}×
          </Button>}
          {downloadHref ? <Button {...downloadProps} href={downloadHref} target={/^(https?:)?\/\//i.test(downloadHref) ? "_blank" : undefined} reloadDocument download={name ?? true}><Icon as={Download} tone="inherit" /></Button>
            : onDownload ? <Button {...downloadProps}><Icon as={Download} tone="inherit" /></Button> : null}
        </div>
      </div>
      {children ? <div data-slot="audio-player-content" className="min-w-0">{children}</div> : null}
    </div>
  );
}
