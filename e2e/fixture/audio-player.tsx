import { useState } from "react";
import { createRoot } from "react-dom/client";
import { AudioPlayer, readAudioWave, type AudioWave } from "../../src/components/audio-player";
import { ChatBubble, ChatThread } from "../../src/components/chat";
import { Button } from "../../src/components/button/button";
import { KitProvider } from "../../src/providers/kit-provider";
import "./style.css";

/** `?dark`, `?rtl`, `?nl` and `?tone=success`. The spec serves the sounds. */
const params = new URLSearchParams(location.search);
document.documentElement.classList.toggle("dark", params.has("dark"));
document.documentElement.dir = params.has("rtl") ? "rtl" : "ltr";
const PEAKS = [2, 5, 9, 14, 11, 6, 3, 1, 4, 10, 16, 13, 18, 12, 7, 9, 5, 2, 1, 0, 0, 3, 8, 12, 19, 15, 10, 13, 8, 4, 6, 11, 14, 9, 5, 7, 3, 1, 2, 6, 9, 12, 8, 10, 6, 4, 2, 1];
const NL = { Play: "Afspelen", Pause: "Pauzeren", Download: "Downloaden", "Download {name}": "{name} downloaden", "Try again": "Opnieuw proberen", "Can't be played": "Kan niet worden afgespeeld", "Audio unavailable": "Audio niet beschikbaar" };
const sound = { src: "/sound.wav", name: "Voice message.wav", duration: 20, peaks: PEAKS, downloadHref: "/sound.wav" };

function Measured() {
  const [wave, setWave] = useState<AudioWave | null>();
  return <div className="flex flex-col gap-2">
    <Button variant="secondary" size="sm" className="w-fit" onPress={() => void fetch("/sound.wav").then((response) => response.blob()).then(readAudioWave).then((result) => setWave(result ?? null))}>Measure</Button>
    <output data-testid="wave">{wave === undefined ? "" : JSON.stringify(wave)}</output>
    <AudioPlayer src="/sound.wav" label="Measured" {...wave} />
  </div>;
}

function Renewed() {
  const [src, setSrc] = useState("/broken-expired.wav");
  return <AudioPlayer src={src} recordingId="r1" label="Renewed" duration={20} onError={() => setSrc("/sound.wav")} />;
}

createRoot(document.getElementById("root")!).render(
  <KitProvider locale={params.has("rtl") ? "ar" : params.has("nl") ? "nl-NL" : "en-GB"} messages={params.has("nl") ? NL : undefined} motion={false}>
    <main className="flex min-h-screen flex-col gap-6 bg-background p-4 text-foreground">
      <div className="flex h-(--size-step-120) flex-col"><ChatThread variant="direct" messageIds={["in", "out", "even"]}>
        <ChatBubble messageId="in" sender="Jan" time="10:32" direction="in" attachments={[{ id: "a", kind: "audio", label: "Received", ...sound }]} />
        <ChatBubble messageId="out" sender="You" time="10:33" direction="out" status="read" tone={params.get("tone") === "success" ? "success" : "primary"} text="Here is the recording and the delivery note." attachments={[
          { id: "b", kind: "audio", label: "Sent", ...sound, children: <Button variant="secondary" size="xs">Write out</Button> },
          { id: "c", kind: "document", name: "Delivery.pdf", size: "82 kB" },
        ]} />
        <ChatBubble messageId="even" sender="You" time="10:34" direction="out" status="failed" attachments={[{ id: "d", kind: "audio", label: "Broken", ...sound, src: "/broken.wav", peaks: undefined }]} />
      </ChatThread></div>
      <AudioPlayer {...sound} label="Plain" />
      <AudioPlayer src="/sound.wav" label="Unknown length" />
      <AudioPlayer label="No source" onDownload={() => undefined} />
      <div className="w-(--size-step-48) bg-background-sunken"><AudioPlayer {...sound} label="Narrow" /></div>
      <Measured />
      <Renewed />
    </main>
  </KitProvider>,
);
