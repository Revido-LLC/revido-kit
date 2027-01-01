"use client";

import { useEffect, useRef, useState, type AudioHTMLAttributes, type RefObject } from "react";
import { useIsomorphicLayoutEffect } from "../../lib/use-isomorphic-layout-effect";

export interface AudioEvents {
  onPlay?: () => void;
  onPause?: () => void;
  onEnded?: () => void;
  onError?: () => void;
}

interface AudioOptions extends AudioEvents {
  src: string | undefined;
  recordingId: string | undefined;
  duration: number | undefined;
  /** Gets `--played` on every frame while the sound plays, so the track moves smoothly without a render. */
  trackRef: RefObject<HTMLElement | null>;
}

/** How long after a failure a renewed address still continues the sound, in milliseconds. */
const RESUME_WITHIN = 10_000;

const length = (seconds: number | undefined) => (seconds !== undefined && Number.isFinite(seconds) && seconds > 0 ? seconds : undefined);
export const playedShare = (position: number, duration: number | undefined) => `${duration ? Math.min(100, Math.max(0, (position / duration) * 100)) : 0}%`;

/** State and actions of one `<audio>` element. Spread `audioProps` on it. */
export function useAudio({ src: givenSrc, recordingId, duration: knownDuration, trackRef, onPlay, onPause, onEnded, onError }: AudioOptions) {
  const audioRef = useRef<HTMLAudioElement>(null);
  /** A place chosen before the browser knew the file. */
  const pendingPosition = useRef<number | undefined>(undefined);
  const [isPlaying, setPlaying] = useState(false);
  const [isWaiting, setWaiting] = useState(false);
  const [hasFailed, setFailed] = useState(false);
  const [position, setPosition] = useState(0);
  const [measured, setMeasured] = useState<number>();
  const [rate, setRate] = useState(1);
  const duration = measured ?? length(knownDuration);

  const [{ src, id }, setLoaded] = useState({ src: givenSrc, id: recordingId });
  const isSameRecording = recordingId !== undefined && recordingId === id;
  // A renewed address of the same recording waits while the old one is in use, or the sound would stop halfway.
  if (givenSrc !== src && !(isSameRecording && givenSrc && !hasFailed && (isPlaying || position > 0))) {
    setLoaded({ src: givenSrc, id: recordingId });
    setPlaying(false);
    setWaiting(false);
    setFailed(false);
    setMeasured(undefined);
    if (!isSameRecording) setPosition(0);
  }
  /** The sound that broke off, and when. */
  const broken = useRef<{ id: string; at: number } | undefined>(undefined);
  /** Off once a renewed address continues by itself, until sound is heard: when that one fails too, trying stops. */
  const mayResume = useRef(true);
  // The browser starts a new address at zero: another recording belongs there, a renewed one where it was. Set before
  // the browser reports that zero.
  useIsomorphicLayoutEffect(() => {
    // Taking the address away does not stop what is loaded, and nothing on the page could stop it after this.
    if (!src && audioRef.current && !audioRef.current.paused) {
      audioRef.current.pause();
      audioRef.current.load();
    }
    pendingPosition.current = position || undefined;
    // Whoever was listening still is, for a moment. Later a sound that starts by itself would be a surprise.
    const wasListening = broken.current && broken.current.id === id && performance.now() - broken.current.at < RESUME_WITHIN;
    broken.current = undefined;
    if (!wasListening) return;
    play();
    mayResume.current = false;
  }, [src]);

  // One sound at a time, whoever owns the other player. A muted video makes no sound.
  useEffect(() => {
    if (!isPlaying) return;
    const giveWay = ({ target }: Event) => {
      if (target instanceof HTMLMediaElement && target !== audioRef.current && !target.muted) audioRef.current?.pause();
    };
    document.addEventListener("play", giveWay, true);
    return () => document.removeEventListener("play", giveWay, true);
  }, [isPlaying]);

  useEffect(() => {
    if (!isPlaying || !duration || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    let frame = requestAnimationFrame(function move() {
      const audio = audioRef.current;
      if (audio && pendingPosition.current === undefined && trackRef.current?.dataset.scrubbing === undefined) {
        trackRef.current?.style.setProperty("--played", playedShare(audio.currentTime, duration));
      }
      frame = requestAnimationFrame(move);
    });
    return () => cancelAnimationFrame(frame);
  }, [isPlaying, duration, trackRef]);

  const fail = () => {
    if (isPlaying && mayResume.current && recordingId !== undefined) broken.current = { id: recordingId, at: performance.now() };
    setPlaying(false);
    setWaiting(false);
    setFailed(true);
  };
  const applyRate = (audio: HTMLAudioElement, next: number) => {
    // Loading a file sets the speed back to the default one, so that is the one to change too.
    audio.defaultPlaybackRate = next;
    audio.playbackRate = next;
  };

  const play = () => {
    const audio = audioRef.current;
    if (!audio || !src) return;
    if (hasFailed) {
      setFailed(false);
      pendingPosition.current = position || undefined;
      audio.load();
    }
    applyRate(audio, rate);
    mayResume.current = true;
    setPlaying(true);
    audio.play().catch((error: unknown) => {
      // Paused or replaced before it began, or the browser wants another press. Neither says anything about the file.
      if (error instanceof DOMException && error.name === "NotSupportedError") fail();
      else setPlaying(!audio.paused);
    });
  };

  const seek = (seconds: number) => {
    const audio = audioRef.current;
    if (!audio || !duration) return;
    const next = Math.min(duration, Math.max(0, seconds));
    setPosition(next);
    pendingPosition.current = audio.readyState >= HTMLMediaElement.HAVE_METADATA ? undefined : next;
    if (pendingPosition.current === undefined) audio.currentTime = next;
  };

  const readDuration = () => { if (audioRef.current) setMeasured(length(audioRef.current.duration)); };
  const readPosition = () => { if (audioRef.current && pendingPosition.current === undefined) setPosition(audioRef.current.currentTime); };

  /** An iPhone can ignore a place that is set before it can play, so it is set again then. */
  const arrive = () => {
    const audio = audioRef.current;
    setWaiting(false);
    if (audio && pendingPosition.current !== undefined && Math.abs(audio.currentTime - pendingPosition.current) > 0.5) audio.currentTime = pendingPosition.current;
    pendingPosition.current = undefined;
  };

  const audioProps: AudioHTMLAttributes<HTMLAudioElement> = {
    onPlay: () => { setPlaying(true); onPlay?.(); },
    onPlaying: () => { mayResume.current = true; setWaiting(false); },
    onWaiting: () => setWaiting(true),
    onCanPlay: arrive,
    onPause: () => {
      setPlaying(false);
      setWaiting(false);
      readPosition();
      // A sound that ends is paused by the browser first.
      if (!audioRef.current?.ended) onPause?.();
    },
    onEnded: () => { setPlaying(false); setWaiting(false); setPosition(0); onEnded?.(); },
    onTimeUpdate: () => {
      const audio = audioRef.current;
      if (!audio || audio.ended) return;
      // After a jump, "waiting" can be the last thing a browser reports. Sound that goes on is not waiting.
      if (!audio.paused && !audio.seeking && audio.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA) setWaiting(false);
      readPosition();
    },
    onDurationChange: readDuration,
    onLoadedMetadata: () => {
      readDuration();
      if (audioRef.current && pendingPosition.current !== undefined) audioRef.current.currentTime = pendingPosition.current;
    },
    onError: () => { fail(); onError?.(); },
  };

  return {
    src,
    audioRef,
    audioProps,
    isPlaying,
    isWaiting: isPlaying && isWaiting,
    hasFailed,
    position,
    duration,
    rate,
    play,
    pause: () => audioRef.current?.pause(),
    seek,
    changeRate: (next: number) => { setRate(next); if (audioRef.current) applyRate(audioRef.current, next); },
  };
}
