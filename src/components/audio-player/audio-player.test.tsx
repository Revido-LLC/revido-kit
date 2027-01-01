// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { KitProvider } from "../../providers/kit-provider";
import { ChatBubble } from "../chat/chat";
import { FilePreview } from "../file-preview/file-preview";
import { AudioPlayer } from "./audio-player";
import { barHeights } from "./waveform";

const audioOf = (name: string) => screen.getByRole("group", { name }).querySelector("audio")!;
const clockOf = (name: string) => screen.getByRole("group", { name }).querySelector('[data-slot="audio-player-time"]');
const press = (name: string) => fireEvent.click(screen.getByRole("button", { name }));

beforeEach(() => {
  // jsdom has no player: play and pause only change the flag and tell the page, as a browser does.
  const paused = new WeakMap<HTMLMediaElement, boolean>();
  vi.spyOn(HTMLMediaElement.prototype, "paused", "get").mockImplementation(function (this: HTMLMediaElement) { return paused.get(this) ?? true; });
  vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(async function (this: HTMLMediaElement) { paused.set(this, false); this.dispatchEvent(new Event("play")); });
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(function (this: HTMLMediaElement) { paused.set(this, true); this.dispatchEvent(new Event("pause")); });
  vi.spyOn(HTMLMediaElement.prototype, "load").mockImplementation(() => undefined);
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe("AudioPlayer", () => {
  it("asks for nothing up front and shows the length it was given", () => {
    render(<AudioPlayer src="/a.ogg" label="Voice message" duration={67.4} />);
    expect(audioOf("Voice message")).toHaveAttribute("preload", "none");
    expect(clockOf("Voice message")).toHaveTextContent(/^1:07$/);
    expect(screen.getByRole("slider")).toHaveAttribute("aria-valuetext", "0 seconds of 1 minute 7 seconds");
  });

  it.each([undefined, 0, -3, NaN, Infinity])("never shows a length of zero for %s", (duration) => {
    render(<AudioPlayer src="/a.ogg" label="Voice message" duration={duration} />);
    expect(clockOf("Voice message")).toHaveTextContent("–:––");
    expect(screen.getByRole("slider")).toBeDisabled();
  });

  it("gives the shortest recording a length of one second", () => {
    render(<AudioPlayer src="/a.ogg" label="Voice message" duration={0.3} />);
    expect(clockOf("Voice message")).toHaveTextContent(/^0:01$/);
  });

  it("stops waiting once the sound goes on, also when the browser does not say so", async () => {
    render(<AudioPlayer src="/a.ogg" label="Voice message" duration={20} />);
    await act(async () => press("Play"));
    const audio = audioOf("Voice message");
    const report = (readyState: number, seeking: boolean) => {
      Object.defineProperties(audio, { readyState: { configurable: true, value: readyState }, seeking: { configurable: true, value: seeking } });
      fireEvent.timeUpdate(audio);
      return screen.getByRole("group").dataset.state;
    };
    fireEvent.waiting(audio);
    expect([report(HTMLMediaElement.HAVE_CURRENT_DATA, false), report(HTMLMediaElement.HAVE_ENOUGH_DATA, true)]).toEqual(["loading", "loading"]);
    expect(report(HTMLMediaElement.HAVE_ENOUGH_DATA, false)).toBe("playing");
  });

  it("plays, waits, pauses and reports it", async () => {
    const onPlay = vi.fn();
    const onPause = vi.fn();
    render(<AudioPlayer src="/a.ogg" label="Voice message" duration={20} onPlay={onPlay} onPause={onPause} />);
    await act(async () => press("Play"));
    const group = screen.getByRole("group");
    fireEvent.waiting(audioOf("Voice message"));
    expect(group).toHaveAttribute("data-state", "loading");
    expect(screen.getByRole("button", { name: "Pause" })).toBeEnabled();
    fireEvent.playing(audioOf("Voice message"));
    expect(group).toHaveAttribute("data-state", "playing");
    press("Pause");
    expect(onPlay).toHaveBeenCalledOnce();
    expect(onPause).toHaveBeenCalledOnce();
    expect(screen.getByRole("button", { name: "Play" })).toBeVisible();
  });

  it("gives way to any other sound, but not to a muted video", async () => {
    render(<><AudioPlayer src="/a.ogg" label="First" duration={20} /><video data-testid="other" /></>);
    await act(async () => press("Play"));
    const other = screen.getByTestId<HTMLVideoElement>("other");
    other.muted = true;
    fireEvent.play(other);
    expect(screen.getByRole("group")).toHaveAttribute("data-state", "playing");
    other.muted = false;
    fireEvent.play(other);
    expect(screen.getByRole("button", { name: "Play" })).toBeVisible();
  });

  it("stays ready when the browser refuses to start, which says nothing about the file", async () => {
    vi.mocked(HTMLMediaElement.prototype.play).mockRejectedValue(new DOMException("", "NotAllowedError"));
    render(<AudioPlayer src="/a.ogg" label="Voice message" duration={20} />);
    await act(async () => press("Play"));
    expect(screen.getByRole("group")).toHaveAttribute("data-state", "idle");
    expect(screen.queryByText("Can't be played")).toBeNull();
  });

  it("does not let a screen reader count along, and steps from where the sound is", async () => {
    render(<AudioPlayer src="/a.ogg" label="Voice message" duration={20} />);
    const audio = audioOf("Voice message");
    vi.spyOn(audio, "readyState", "get").mockReturnValue(4);
    await act(async () => press("Play"));
    audio.currentTime = 7;
    fireEvent.timeUpdate(audio);
    const slider = screen.getByRole("slider");
    expect(clockOf("Voice message")).toHaveTextContent("0:07 / 0:20");
    expect(slider).toHaveAttribute("aria-valuetext", "0 seconds of 20 seconds");
    fireEvent.keyDown(slider, { key: "ArrowRight" });
    expect(audio.currentTime).toBe(8);
    expect(slider).toHaveAttribute("aria-valuetext", "8 seconds of 20 seconds");
    audio.currentTime = 12;
    fireEvent.timeUpdate(audio);
    fireEvent.change(slider, { target: { value: "10" } });
    expect(audio.currentTime).toBe(14);
    fireEvent.change(slider, { target: { value: "0" } });
    expect(audio.currentTime).toBe(0);
    audio.currentTime = 3;
    press("Pause");
    expect(slider).toHaveAttribute("aria-valuetext", "3 seconds of 20 seconds");
  });

  it("keeps playing when the address of the same recording is renewed, and takes the new one after a failure", async () => {
    const player = (src: string, recordingId = "r1") => <AudioPlayer src={src} recordingId={recordingId} label="Voice message" duration={20} />;
    const { rerender } = render(player("/a.ogg?key=1"));
    rerender(player("/a.ogg?key=2"));
    const audio = audioOf("Voice message");
    expect(audio).toHaveAttribute("src", "/a.ogg?key=2");
    await act(async () => press("Play"));
    audio.currentTime = 7;
    fireEvent.timeUpdate(audio);
    rerender(player("/a.ogg?key=3"));
    expect(audio).toHaveAttribute("src", "/a.ogg?key=2");
    expect(screen.getByRole("group")).toHaveAttribute("data-state", "playing");
    await act(async () => { fireEvent.error(audio); });
    expect(audio).toHaveAttribute("src", "/a.ogg?key=3");
    expect(clockOf("Voice message")).toHaveTextContent("0:07 / 0:20");
    expect(screen.getByRole("group")).toHaveAttribute("data-state", "playing");
    expect(HTMLMediaElement.prototype.play).toHaveBeenCalledTimes(2);
    rerender(player("/b.ogg", "r2"));
    expect(audio).toHaveAttribute("src", "/b.ogg");
    expect(HTMLMediaElement.prototype.play).toHaveBeenCalledTimes(2);
    expect(clockOf("Voice message")).toHaveTextContent(/^0:20$/);
  });

  it("does not keep asking for a new address when that one fails too, until the next press", async () => {
    const renew = vi.fn();
    const player = (key: number) => <AudioPlayer src={`/a.ogg?key=${key}`} recordingId="r1" label="Voice message" duration={20} onError={renew} />;
    const { rerender } = render(player(1));
    const audio = audioOf("Voice message");
    const failAndRenew = async (key: number) => { await act(async () => { fireEvent.error(audio); }); await act(async () => rerender(player(key))); };
    await act(async () => press("Play"));
    await failAndRenew(2);
    expect(screen.getByRole("group")).toHaveAttribute("data-state", "playing");
    await failAndRenew(3);
    expect(renew).toHaveBeenCalledTimes(2);
    expect(screen.getByRole("button", { name: "Play" })).toBeVisible();
    expect(HTMLMediaElement.prototype.play).toHaveBeenCalledTimes(2);
    // Once it has been heard, a later failure may continue again.
    await act(async () => press("Play"));
    fireEvent.playing(audio);
    await failAndRenew(4);
    expect(screen.getByRole("group")).toHaveAttribute("data-state", "playing");
  });

  it("stops when its address is taken away", async () => {
    const { rerender } = render(<AudioPlayer src="/a.ogg" label="Voice message" duration={20} />);
    await act(async () => press("Play"));
    rerender(<AudioPlayer label="Voice message" duration={20} />);
    expect(HTMLMediaElement.prototype.pause).toHaveBeenCalledOnce();
    expect(HTMLMediaElement.prototype.load).toHaveBeenCalledOnce();
    expect(screen.getByText("Audio unavailable")).toBeVisible();
  });

  it("opens a download of another site in a new tab, and one of its own in place", () => {
    const { rerender } = render(<AudioPlayer src="/a.ogg" downloadHref="https://files.example/a.ogg" />);
    expect(screen.getByRole("link")).toHaveAttribute("target", "_blank");
    rerender(<AudioPlayer src="/a.ogg" downloadHref="/a.ogg" />);
    expect(screen.getByRole("link")).not.toHaveAttribute("target");
  });

  it("explains a failure, keeps the download, and starts clean with a new address", () => {
    const onError = vi.fn();
    const player = (src: string) => <AudioPlayer src={src} label="Voice message" name="voice.ogg" duration={20} downloadHref="/a.ogg" onError={onError} />;
    const { rerender } = render(player("/a.ogg"));
    fireEvent.error(audioOf("Voice message"));
    expect(screen.getByRole("status")).toHaveTextContent("Can't be played");
    expect(screen.getByRole("link", { name: "Download voice.ogg" })).toHaveAttribute("download", "voice.ogg");
    expect(onError).toHaveBeenCalledOnce();
    expect(screen.queryByRole("button", { name: /Speed/ })).toBeNull();
    press("Try again");
    expect(HTMLMediaElement.prototype.load).toHaveBeenCalledOnce();
    fireEvent.error(audioOf("Voice message"));
    rerender(player("/b.ogg"));
    expect(screen.getByRole("button", { name: "Play" })).toBeEnabled();
    expect(clockOf("Voice message")).toHaveTextContent("0:20");
  });

  it("says that a recording without an address is unavailable", () => {
    const onDownload = vi.fn();
    render(<AudioPlayer name="old.ogg" onDownload={onDownload} />);
    expect(screen.getByRole("group", { name: "old.ogg" })).toHaveAttribute("data-state", "unavailable");
    expect(screen.getByRole("status")).toHaveTextContent("Audio unavailable");
    expect(screen.getByRole("button", { name: "Play" })).toBeDisabled();
    press("Download old.ogg");
    expect(onDownload).toHaveBeenCalledOnce();
  });

  it("keeps the speed through a load, and writes numbers and words of the language", () => {
    render(<KitProvider locale="nl-NL" messages={{ Play: "Afspelen", "Speed {speed}×": "Snelheid {speed}×", "{current} of {total}": "{current} van {total}" }}><AudioPlayer src="/a.ogg" label="Spraakbericht" duration={20} /></KitProvider>);
    press("Snelheid 1×");
    expect(screen.getByRole("button", { name: "Snelheid 1,5×" })).toHaveTextContent("1,5×");
    expect(audioOf("Spraakbericht")).toHaveProperty("defaultPlaybackRate", 1.5);
    expect(screen.getByRole("button", { name: "Afspelen" })).toBeVisible();
    expect(screen.getByRole("slider")).toHaveAttribute("aria-valuetext", "0 seconden van 20 seconden");
    press("Snelheid 1,5×");
    press("Snelheid 2×");
    expect(screen.getByRole("button", { name: "Snelheid 1×" })).toBeVisible();
  });
});

describe("the bars", () => {
  it("keep the loudest moment, whatever the scale and number of the measurements", () => {
    expect(barHeights([0, 50, 100, 25], 2)).toEqual([0.5, 1]);
    expect(barHeights([0, 1], 3)).toEqual([0, 0.5, 1]);
    expect(barHeights([5], 3)).toEqual([1, 1, 1]);
    expect(barHeights([-4, NaN, 2], 3)).toEqual([0, 0, 1]);
  });
  it("are not drawn as a waveform when nothing was measured", () => {
    for (const peaks of [undefined, [], [0, 0]]) expect(barHeights(peaks, 4)).toBeUndefined();
  });
});

describe("where it is used", () => {
  it("plays an audio attachment with an address in a chat, with your content below it", () => {
    render(<ChatBubble messageId="m1" sender="Jan" direction="in" time="18:01" attachments={[{ id: "a", kind: "audio", label: "Voice message", src: "/a.ogg", duration: 18, children: <p>Hello there</p> }]} />);
    expect(screen.getByRole("group", { name: "Voice message" })).toHaveAttribute("data-slot", "audio-player");
    expect(screen.getByText("Hello there")).toBeVisible();
    expect(screen.getByRole("article")).toHaveAccessibleName("Jan, 18:01: Voice message");
  });
  it("does not play an attachment marked unavailable", () => {
    render(<ChatBubble messageId="m1" sender="Jan" direction="in" time="18:01" attachments={[{ id: "a", kind: "audio", label: "Voice message", src: "/a.ogg", unavailable: true }]} />);
    expect(screen.getByText("Voice message · Media unavailable")).toBeVisible();
  });
  it("shows an audio file in FilePreview, and its fallback when that fails", () => {
    render(<FilePreview src="/a.ogg" name="a.ogg" fallback={<p>Download it</p>} />);
    fireEvent.error(audioOf("a.ogg"));
    expect(screen.getByText("Download it")).toBeVisible();
  });
});
