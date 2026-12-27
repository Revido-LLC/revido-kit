export interface AudioWave {
  /** Loudness from start to end, each from 0 to 1. */
  peaks: number[];
  /** Length in seconds. */
  duration: number;
}

/** The lowest rate every browser decodes at. Enough for a picture of the sound, and a sixth of the memory. */
const SAMPLE_RATE = 8000;
/** Twenty to thirty minutes of voice message. A longer one takes so much memory that a phone can close the page. */
const MAX_BYTES = 4 * 1024 * 1024;

/**
 * Measures the real waveform and length of a recording for `AudioPlayer`: `<AudioPlayer src={url} {...wave} />`.
 * Pass the file's bytes; the Kit never fetches. Best done once, when the recording is sent or received, and saved.
 * Resolves to `undefined` when the browser cannot read the format or the file is over 4 MB, and the player then
 * shows its even track.
 */
export async function readAudioWave(blob: Blob, count = 96): Promise<AudioWave | undefined> {
  if (blob.size === 0 || blob.size > MAX_BYTES || typeof OfflineAudioContext === "undefined") return undefined;
  try {
    const sound = await new OfflineAudioContext(1, 1, SAMPLE_RATE).decodeAudioData(await blob.arrayBuffer());
    const channels = Array.from({ length: sound.numberOfChannels }, (_, index) => sound.getChannelData(index));
    const size = sound.length / count;
    const loudness = Array.from({ length: count }, (_, index) => {
      let sum = 0;
      let samples = 0;
      for (const channel of channels) {
        for (let at = Math.floor(index * size); at < Math.floor((index + 1) * size); at += 1) {
          sum += channel[at]! ** 2;
          samples += 1;
        }
      }
      return samples ? Math.sqrt(sum / samples) : 0;
    });
    const loudest = Math.max(...loudness);
    return { peaks: loudness.map((value) => (loudest ? Math.round((value / loudest) * 100) / 100 : 0)), duration: sound.duration };
  } catch {
    return undefined;
  }
}
