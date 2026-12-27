---
"@revido/kit": minor
---

New `AudioPlayer`: one recording in the familiar form of a voice message, with play and pause, a waveform to press or drag, the time, speed and a quiet download. It loads nothing before the first press, pauses every other player on the page, takes the colors of a received or sent bubble and fits from about 200px wide. `readAudioWave(blob)` measures a recording's real waveform and length; without one the track is even.

A chat attachment of kind `audio` with a `src` plays in it, with `children` (such as a transcript) below; without a `src`, `children` stay your own player as before. `FilePreview` shows it for audio files instead of the browser's own controls.
