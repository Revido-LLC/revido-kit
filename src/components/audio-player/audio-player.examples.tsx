"use client";

import { useEffect, useState, type ReactNode } from "react";
import { defineExamples } from "../../lib/examples";
import { Button } from "../button/button";
import { ChatBubble, ChatMessageGroup } from "../chat/chat";
import { AudioPlayer } from "./audio-player";

export const MELODY_SECONDS = 14;
const NOTES = [262, 330, 392, 494, 440, 392, 330, 294];

/** Loudness of the sample at a moment: soft notes in phrases, with a pause between them. */
function loudness(second: number) {
  const phrase = second % 4.5;
  if (phrase > 3.6) return 0;
  const note = (second * 2.5) % 1;
  return Math.min(1, note * 14) * (1 - note) ** 1.4 * (0.45 + 0.55 * Math.abs(Math.sin(second * 1.9)));
}
export const MELODY_PEAKS = Array.from({ length: 96 }, (_, index) => {
  const start = (index / 96) * MELODY_SECONDS;
  return Math.round(Math.max(...Array.from({ length: 12 }, (_, step) => loudness(start + (step * MELODY_SECONDS) / 1152))) * 100) / 100;
});

/** A short melody made here, so the examples play without a file or a network. */
function melody() {
  const rate = 8000;
  const count = MELODY_SECONDS * rate;
  const view = new DataView(new ArrayBuffer(44 + count));
  const text = (at: number, value: string) => [...value].forEach((letter, index) => view.setUint8(at + index, letter.charCodeAt(0)));
  text(0, "RIFF"); view.setUint32(4, 36 + count, true); text(8, "WAVEfmt ");
  view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true);
  view.setUint32(24, rate, true); view.setUint32(28, rate, true); view.setUint16(32, 1, true); view.setUint16(34, 8, true);
  text(36, "data"); view.setUint32(40, count, true);
  for (let index = 0; index < count; index += 1) {
    const second = index / rate;
    const tone = NOTES[Math.floor(second * 2.5) % NOTES.length]! * 2 * Math.PI * second;
    view.setUint8(44 + index, 128 + Math.round(70 * loudness(second) * (0.8 * Math.sin(tone) + 0.2 * Math.sin(2 * tone))));
  }
  return URL.createObjectURL(new Blob([view.buffer], { type: "audio/wav" }));
}

/** Gives its children the address of the melody. */
export function Melody({ children }: { children: (src: string) => ReactNode }) {
  const [src, setSrc] = useState("about:blank");
  useEffect(() => {
    const url = melody();
    setSrc(url);
    return () => URL.revokeObjectURL(url);
  }, []);
  return children(src);
}

function Transcript() {
  const [isShown, setShown] = useState(false);
  return isShown ? <p className="text-xs text-foreground-secondary">“Hi, the pallets arrived this morning. Two boxes are damaged, I will send you the photos.”</p>
    : <Button variant="secondary" size="xs" onPress={() => setShown(true)}>Write out</Button>;
}

export const { meta, examples } = defineExamples({
  component: "AudioPlayer", category: "data-display", status: "beta",
  description: "One recording, in the familiar form of a voice message: play, a waveform to press or drag, time, speed and download.",
  whenToUse: [
    "Voice messages, call recordings and other single sounds.",
    "In a chat: give the ChatBubble attachment of kind \"audio\" a `src`, with the same props. The player takes the colors of the bubble.",
    "Pass `duration` when you know it: nothing is loaded before the first press, so without it the length shows after that.",
    "For a real waveform pass `peaks`. `readAudioWave(blob)` measures both once, for example when a recording is sent or received; save the result. Without `peaks` the track is even, never invented.",
    "Put a transcript, or a button that asks for one, in `children`.",
  ],
  whenNotToUse: ["Video, playlists or background music.", "A sound that starts by itself.", "A file of any type: use FilePreview, which shows this player for audio."],
  keyboard: ["Enter / Space — play or pause, change the speed, download.", "On the waveform: Arrow keys — 1 second (5 in a recording over a minute); Page Up / Page Down — a larger step; Home / End — start and end."],
  tokens: ["primary", "primary-foreground", "primary-text", "secondary", "foreground", "foreground-secondary", "ring"],
  related: ["ChatThread", "FilePreview", "AttachmentCard"],
  preview: () => <Melody>{(src) => <AudioPlayer src={src} label="Voice message" duration={MELODY_SECONDS} peaks={MELODY_PEAKS} />}</Melody>,
}, [
  {
    name: "With and without a waveform",
    description: "Peaks draw the real waveform. Without them the track is even.",
    render: () => <Melody>{(src) => <div className="flex w-full max-w-md flex-col gap-6">
      <AudioPlayer src={src} label="Voice message from Jan" name="voice-message.wav" duration={MELODY_SECONDS} peaks={MELODY_PEAKS} downloadHref={src} />
      <AudioPlayer src={src} label="Call recording" name="call.wav" duration={MELODY_SECONDS} downloadHref={src} />
    </div>}</Melody>,
    code: '<AudioPlayer src="/recordings/voice-message.ogg" label="Voice message from Jan" name="voice-message.ogg" duration={14} peaks={[0.2, 0.7, 1, 0.4, 0.6, 0.1]} downloadHref="/recordings/voice-message.ogg" />',
  },
  {
    name: "In a chat",
    description: "An audio attachment with a `src`. The player takes the colors of a received and a sent bubble.",
    render: () => <Melody>{(src) => <div className="flex w-full flex-col gap-3">
      <ChatMessageGroup direction="in" sender="Jan" showSender={false}>
        <ChatBubble messageId="voice-in" sender="Jan" direction="in" time="18:01" attachments={[{ id: "in", kind: "audio", label: "Voice message from Jan", src, name: "voice-message.wav", duration: MELODY_SECONDS, peaks: MELODY_PEAKS, downloadHref: src }]} />
      </ChatMessageGroup>
      <ChatMessageGroup direction="out" sender="You">
        <ChatBubble messageId="voice-out" sender="You" direction="out" time="18:04" status="read" attachments={[{ id: "out", kind: "audio", label: "Your voice message", src, name: "reply.wav", duration: MELODY_SECONDS, peaks: MELODY_PEAKS, downloadHref: src }]} />
      </ChatMessageGroup>
    </div>}</Melody>,
    code: '<ChatBubble messageId="m1" sender="Jan" direction="in" time="18:01" attachments={[{ id: "a1", kind: "audio", label: "Voice message from Jan", src: "/recordings/voice-message.ogg", name: "voice-message.ogg", duration: 14, peaks: [0.2, 0.7, 1, 0.4], downloadHref: "/recordings/voice-message.ogg" }]} />',
  },
  {
    name: "Transcript",
    description: "Your own content below the player.",
    render: () => <Melody>{(src) => <div className="w-full max-w-md"><AudioPlayer src={src} label="Voice message from Jan" duration={MELODY_SECONDS} peaks={MELODY_PEAKS}><Transcript /></AudioPlayer></div>}</Melody>,
    code: '<AudioPlayer src="/recordings/voice-message.ogg" label="Voice message from Jan" duration={14}>\n  <p className="text-xs text-foreground-secondary">Hi, the pallets arrived this morning.</p>\n</AudioPlayer>',
  },
  {
    name: "Unavailable, and in a narrow place",
    description: "Without a `src` the player says so and keeps the download. In a narrow place speed and download move below.",
    render: () => <Melody>{(src) => <div className="flex w-full flex-wrap gap-8">
      <div className="w-full max-w-sm"><AudioPlayer label="Expired recording" onDownload={() => undefined} /></div>
      <div className="w-(--size-step-48)"><AudioPlayer src={src} label="Voice message" duration={MELODY_SECONDS} peaks={MELODY_PEAKS} onDownload={() => undefined} /></div>
    </div>}</Melody>,
    code: '<AudioPlayer label="Expired recording" downloadHref="/recordings/voice-message.ogg" />',
  },
]);
