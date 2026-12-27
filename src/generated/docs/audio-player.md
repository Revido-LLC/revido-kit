# AudioPlayer

> One recording, in the familiar form of a voice message: play, a waveform to press or drag, time, speed and download.

- Status: **beta**
- Category: Data display
- Import: `import { AudioPlayer } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/audio-player

Plays one recording, in the familiar form of a voice message: play and pause, a waveform to press or drag, the time,
the speed and a quiet download. It takes the colors of what it stands on, such as a sent or received chat bubble, and
fits from about 200px wide, below about 230px in two rows. Nothing is loaded before the first press, and starting one
pauses every other player on the page. It gives way itself to any other sound of an `<audio>` or `<video>` element on
the page that is not muted.

Use for voice messages, call recordings and other single sounds; in a chat, an attachment of kind `audio` with a
`src` shows it. Not for video, playlists or a sound that starts by itself.

## When to use

- Voice messages, call recordings and other single sounds.
- In a chat: give the ChatBubble attachment of kind "audio" a `src`, with the same props. The player takes the colors of the bubble.
- Pass `duration` when you know it: nothing is loaded before the first press, so without it the length shows after that.
- For a real waveform pass `peaks`. `readAudioWave(blob)` measures both once, for example when a recording is sent or received; save the result. Without `peaks` the track is even, never invented.
- Put a transcript, or a button that asks for one, in `children`.

## When not to use

- Video, playlists or background music.
- A sound that starts by itself.
- A file of any type: use FilePreview, which shows this player for audio.

## Keyboard

- Enter / Space — play or pause, change the speed, download.
- On the waveform: Arrow keys — 1 second (5 in a recording over a minute); Page Up / Page Down — a larger step; Home / End — start and end.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `children` | `ReactNode` |  | Content below the player, such as a transcript or a button that asks for one. |
| `downloadHref` | `string` |  | Shows a download button that opens this address. Browsers save a file of another site only when its server says `Content-Disposition: attachment`; without that it opens in a new tab. |
| `duration` | `number` |  | Length in seconds, when you know it. Shown before the file is loaded; the file's own length replaces it. |
| `label` | `string` |  | Accessible name, for example "Voice message from Jan". Defaults to `name`, then "Audio". |
| `name` | `string` |  | File name, used for the download. |
| `onDownload` | `(() => void)` |  | Shows a download button that calls this. |
| `onEnded` | `(() => void)` |  | The sound played to its end. |
| `onError` | `(() => void)` |  | The file could not be loaded or played. The player shows this and offers another try. The place to renew an expired address, see `recordingId`. |
| `onPause` | `(() => void)` |  | The sound was paused before its end. |
| `onPlay` | `(() => void)` |  | The sound started, from this player or a media key. |
| `peaks` | `readonly number[]` |  | Loudness from start to end, in any scale and number: draws the real waveform. `readAudioWave` measures it. Without it the track is even. |
| `preload` | `"none" \| "metadata" \| "auto"` | `"none"` | What the browser may load before the first press. Keep "none" in a list or chat: browsers stop loading after some dozens of players on one page. |
| `recordingId` | `string` |  | Your own id of the recording, for addresses that change, such as signed links that expire. A new `src` with the same id does not interrupt the sound: it waits until the old one is no longer in use. When the old one has just failed, for example because you renew it in `onError`, the sound continues where it was; when the new one fails too, it waits for a press. |
| `src` | `string` |  | Address of the recording. A new address is a new recording, unless `recordingId` says otherwise. The server must accept range requests, or a browser can only play from the start. Without it the player says that the audio is unavailable. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |

## Examples

### With and without a waveform

Peaks draw the real waveform. Without them the track is even.

Usage fragment · Supply the application values shown below.

```tsx
<AudioPlayer src="/recordings/voice-message.ogg" label="Voice message from Jan" name="voice-message.ogg" duration={14} peaks={[0.2, 0.7, 1, 0.4, 0.6, 0.1]} downloadHref="/recordings/voice-message.ogg" />
```

### In a chat

An audio attachment with a `src`. The player takes the colors of a received and a sent bubble.

Usage fragment · Supply the application values shown below.

```tsx
<ChatBubble messageId="m1" sender="Jan" direction="in" time="18:01" attachments={[{ id: "a1", kind: "audio", label: "Voice message from Jan", src: "/recordings/voice-message.ogg", name: "voice-message.ogg", duration: 14, peaks: [0.2, 0.7, 1, 0.4], downloadHref: "/recordings/voice-message.ogg" }]} />
```

### Transcript

Your own content below the player.

Usage fragment · Supply the application values shown below.

```tsx
<AudioPlayer src="/recordings/voice-message.ogg" label="Voice message from Jan" duration={14}>
  <p className="text-xs text-foreground-secondary">Hi, the pallets arrived this morning.</p>
</AudioPlayer>
```

### Unavailable, and in a narrow place

Without a `src` the player says so and keeps the download. In a narrow place speed and download move below.

Usage fragment · Supply the application values shown below.

```tsx
<AudioPlayer label="Expired recording" downloadHref="/recordings/voice-message.ogg" />
```

## Tokens

- `--primary` — Role: brand action fill tier. Brand accent: primary buttons, focus, selection. (oklch(0.548 0.205 269.41))
- `--primary-foreground` — Role: contrasting text on the brand action fill tier. Text on primary fills. (oklch(1 0 75))
- `--primary-text` — Role: brand text on page and raised surface tiers. Accent-coloured text and links on surfaces (AA). (oklch(0.48 0.2065 269.41) / dark oklch(0.79 0.1055 269.41))
- `--secondary` — Role: neutral control fill tier, visible on popovers and dialogs. Secondary (neutral) control fill. Dark: one step above popovers, so it still shows in dialogs, sheets and menus. (oklch(0.95 0.0029 75) / dark oklch(0.31 0.007 75))
- `--foreground` — Role: primary text tier on page, raised and overlay surfaces. Primary text and icons. (oklch(0.165 0.005 75) / dark oklch(0.95 0.0029 75))
- `--foreground-secondary` — Secondary text: labels, metadata that still matters. AA on every surface. (oklch(0.4 0.0077 75) / dark oklch(0.85 0.0047 75))
- `--ring` — Role: focus indicator tier above controls. Focus ring colour, 3:1 or better on every surface. Apply it solid: `focus-visible:ring-2 focus-visible:ring-ring`. A translucent ring fails contrast. (oklch(0.548 0.205 269.41) / dark oklch(0.68 0.168 269.41))

## Related

- [ChatThread](https://kit.revido.co/components/chat-thread.md)
- [FilePreview](https://kit.revido.co/components/file-preview.md)
- [AttachmentCard](https://kit.revido.co/components/attachment-card.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `children`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "src": {
      "type": "string",
      "description": "Address of the recording. A new address is a new recording, unless `recordingId` says otherwise. The server must accept range requests, or a browser can only play from the start. Without it the player says that the audio is unavailable."
    },
    "recordingId": {
      "type": "string",
      "description": "Your own id of the recording, for addresses that change, such as signed links that expire. A new `src` with the same id does not interrupt the sound: it waits until the old one is no longer in use. When the old one has just failed, for example because you renew it in `onError`, the sound continues where it was; when the new one fails too, it waits for a press."
    },
    "label": {
      "type": "string",
      "description": "Accessible name, for example \"Voice message from Jan\". Defaults to `name`, then \"Audio\"."
    },
    "name": {
      "type": "string",
      "description": "File name, used for the download."
    },
    "duration": {
      "type": "number",
      "description": "Length in seconds, when you know it. Shown before the file is loaded; the file's own length replaces it."
    },
    "peaks": {
      "type": "array",
      "items": {
        "type": "number"
      },
      "description": "Loudness from start to end, in any scale and number: draws the real waveform. `readAudioWave` measures it. Without it the track is even."
    },
    "preload": {
      "type": "string",
      "enum": [
        "none",
        "metadata",
        "auto"
      ],
      "description": "What the browser may load before the first press. Keep \"none\" in a list or chat: browsers stop loading after some dozens of players on one page.",
      "default": "none"
    },
    "downloadHref": {
      "type": "string",
      "description": "Shows a download button that opens this address. Browsers save a file of another site only when its server says `Content-Disposition: attachment`; without that it opens in a new tab."
    },
    "children": {
      "x-kit": "node",
      "description": "Content below the player, such as a transcript or a button that asks for one."
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape."
    },
    "id": {
      "type": "string"
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true
}
```

### Events

```json
[
  {
    "name": "onDownload",
    "payload": {
      "type": "object",
      "properties": {},
      "additionalProperties": false
    }
  },
  {
    "name": "onPlay",
    "payload": {
      "type": "object",
      "properties": {},
      "additionalProperties": false
    }
  },
  {
    "name": "onPause",
    "payload": {
      "type": "object",
      "properties": {},
      "additionalProperties": false
    }
  },
  {
    "name": "onEnded",
    "payload": {
      "type": "object",
      "properties": {},
      "additionalProperties": false
    }
  },
  {
    "name": "onError",
    "payload": {
      "type": "object",
      "properties": {},
      "additionalProperties": false
    }
  }
]
```

## Candidates

- `audio-player/with-and-without-a-waveform` — Peaks draw the real waveform. Without them the track is even.
- `audio-player/unavailable-and-in-a-narrow-place` — Without a `src` the player says so and keeps the download. In a narrow place speed and download move below.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `onDownload` — Event handler; use component events/actions with an app binding.
- `onPlay` — Event handler; use component events/actions with an app binding.
- `onPause` — Event handler; use component events/actions with an app binding.
- `onEnded` — Event handler; use component events/actions with an app binding.
- `onError` — Event handler; use component events/actions with an app binding.
