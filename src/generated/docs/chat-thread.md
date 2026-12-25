# ChatThread

> Real chat threads with grouped incoming/outgoing bubbles, localized day sections, delivery receipts, media and anchored scrolling.

- Status: **beta**
- Category: Data display
- Import: `import { ChatThread, ChatBubble, ChatMessageGroup, ChatDaySeparator, ChatUnreadDivider, ChatSystemNotice, ChatComposerShell } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/chat-thread

Scrollable chat log: follow the bottom, preserve a visible anchor on history/media changes,
and announce only appended messages (history never re-announces). Set a height with className.
Up/Down and Home/End move a roving focus between articles, leaving nested controls/editors alone.
Loaded messages remain mounted, including above 300; see chat docs for the accessibility/media tradeoff.

## When to use

- Messaging conversations with distinct incoming/outgoing messages, whatever channel they come from. Bubbles look the same for every channel; show its icon and name in your header.
- A prepared reply that was not sent: ChatBubble status="draft", with header, draftLabel, onOpen and actions in footer. Outside a conversation use MessagePreview, the same bubble.
- Theme: chat { surface, incoming, outgoing, border, radius } in createTheme. outgoing "brand" is a soft tint instead of the full brand color.
- Call groupChatMessages(messages, { locale, timeZone, now, messages }) for stable timestamp/tiebreak order and DST-safe day → sender groups; system direction always breaks a group. Extend ChatMessage with consumer fields.
- Pass ordered messageIds (including notices) to ChatThread, and onLoadOlder + hasOlder for paged history. Give it a bounded height; place ChatComposerShell beside it in a flex column.
- Use variant=direct on ChatThread to hide incoming attribution for every nested group. ChatBubble bodyClassName styles rich composition; plain text has no block margins or minimum height and reserves inline metadata space. Rich block children use a compact metadata row. ChatComposerShell.top accepts ChatReplyPreview. ChatBubble highlighted flashes quote jumps; selected is visual selection; onReactionClick makes static reaction chips interactive.
- Default body preserves line breaks and linkifies HTTP(S); children accepts EditorReadOnly with fromWhatsAppMarkup. Supply text or aria-label as a rich-body summary.
- All owned copy inherits KitProvider.messages; the pure grouping helper takes the same catalog. App-owned sender/origin/event/media labels and formatted times remain consumer-owned.
- Loaded histories intentionally stay mounted, including above 300 items: dynamic media heights, quoted-message focus and a fully browsable screen-reader log require stable DOM anchors. Load history in pages with onLoadOlder. For exceptionally long archives, paginate conversations or provide a measured, accessible windowing adapter in the consumer; generic fixed-row virtualization loses these guarantees.
- The log uses aria-live=off plus a separate polite arrival counter, so prepended history does not repeat. ResizeObserver follows late media loads and restores the visible anchor when reading older messages.

## When not to use

- Audit events: use Timeline.
- Record comments and field activity: use RecordCommentStream.
- Rich document editing: use Editor, not ChatComposerShell (layout only).

## Keyboard

- Tab — enter the log, current message and message controls.
- Up/Down — previous/next message; Home/End — first/last loaded message. Nested editors and controls retain their own keys.
- Enter/Space — jump to latest, retry, quoted replies, attachments and reactions. Jump returns focus to the latest message.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `messageIds` (required) | `readonly string[]` |  | Ordered stable IDs of all loaded messages (including system notices); update on prepend/append. |
| `hasOlder` | `boolean` | `false` | Controls whether the chat thread older is shown or enabled; set it when that state applies. |
| `loadingOlder` | `boolean` | `false` | Show older-message loading feedback in chat thread; enable it while fetching previous history. |
| `onKeyDown` | `((event: KeyboardEvent<HTMLDivElement>) => void)` |  | Receives key events before the built-in message navigation; preventDefault to opt out. |
| `onLoadOlder` | `(() => void \| Promise<void>)` |  | Load one page of earlier history. Rejections show a localized retry state. |
| `variant` | `"direct" \| "group"` | `group` | Direct threads hide incoming attribution for all nested groups. |
| `children` | `ReactNode` |  |  |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |

## Examples

### Bubble states

Delivery states, retry, deleted, unsupported and unavailable content, and a prepared reply that was not sent.

Usage fragment · Supply the application values shown below.

```tsx
<ChatThread messageIds={["m1", "m2"]} className="h-(--size-step-72)">
  <ChatBubble messageId="m1" sender="You" direction="out" time="17:57" text="Your order is on its way." status="read" />
  <ChatBubble messageId="m2" sender="You" direction="out" status="draft" text="Prepared reply" onOpen={edit} openLabel="Edit reply" footer={<Button size="sm" onPress={send}>Send</Button>} />
</ChatThread>
```

### Mixed thread · English

Realistic local interactions: load history, follow a quote, toggle a reaction, retry, open an attachment and send a draft. Scroll up to see yesterday and incoming image groups.

Usage fragment · Supply the application values shown below.

```tsx
<ChatThread messageIds={messages.map(m => m.id)} hasOlder={hasOlder} onLoadOlder={loadOlder}>
  <ChatDaySeparator>Today</ChatDaySeparator>
  <ChatMessageGroup sender="Jan" direction="in">
    <ChatBubble messageId="m1" sender="Jan" time="17:57" direction="in" text="Ready to review." />
  </ChatMessageGroup>
</ChatThread>
```

### Mixed thread · Nederlands

Complete Dutch catalog via KitProvider.messages, Dutch consumer copy and explicit Europe/Amsterdam grouping/timezone.

Usage fragment · Supply the application values shown below.

```tsx
<KitProvider locale="nl-NL" messages={{ "This message was deleted": "Dit bericht is verwijderd", "Retry sending message": "Bericht opnieuw verzenden" }}>
  <ChatBubble messageId="m1" sender="Jan" time="17:57" direction="in" deleted />
</KitProvider>
```

### Two channels

One look for every channel. The app shows where the conversation comes from in its header.

Usage fragment · Supply the application values shown below.

```tsx
<Header icon={channel.icon} title={customer.name} subtitle={channel.name} />
<ChatThread variant="direct" messageIds={messages.map(m => m.id)}>…</ChatThread>
```

### Voice and video slots

App-owned players, thumbnails and transcripts fit the same message surface; no network or media session is owned by the Kit.

Usage fragment · Supply the application values shown below.

```tsx
<ChatBubble messageId="voice" sender="Jan" time="18:01" direction="in" attachments={[{ id: "v1", kind: "audio", label: "Voice note", children: <audio controls src={authorizedUrl} /> }]} />
```

## Tokens

- `--chat` — Behind the messages of a conversation. Theme: chat.surface. (oklch(0.99 0.0022 75) / dark oklch(0.165 0.005 75))
- `--chat-incoming` — Received message bubble. Theme: chat.incoming. (oklch(0.95 0.0029 75) / dark oklch(0.27 0.0065 75))
- `--chat-outgoing` — Sent message bubble. Theme: chat.outgoing. (oklch(0.548 0.205 269.41))
- `--chat-outgoing-foreground` — Text in a sent message bubble. (oklch(1 0 75))
- `--chat-outgoing-secondary` — Time, delivery ticks and other small text in a sent message bubble. (color-mix(in srgb, oklch(1 0 75) 92%, oklch(0.548 0.205 269.41)))
- `--chat-success` — Success-tone sent message bubble. Theme: chat.outgoing. (oklch(0.5 0.13 150))
- `--foreground` — Role: primary text tier on page, raised and overlay surfaces. Primary text and icons. (oklch(0.165 0.005 75) / dark oklch(0.95 0.0029 75))
- `--foreground-secondary` — Secondary text: labels, metadata that still matters. AA on every surface. (oklch(0.4 0.0077 75) / dark oklch(0.85 0.0047 75))
- `--radius-bubble` — Message bubbles and previews. Theme: chat.radius. (1.25rem)

## Related

- [Avatar](https://kit.revido.co/components/avatar.md)
- [Editor](https://kit.revido.co/components/editor.md)
- [Timeline](https://kit.revido.co/components/timeline.md)
- [Badge](https://kit.revido.co/components/badge.md)
- [Tooltip](https://kit.revido.co/components/tooltip.md)

## Agent readiness

- Readiness: **documented**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `children`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "messageIds": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "description": "Ordered stable IDs of all loaded messages (including system notices); update on prepend/append."
    },
    "variant": {
      "type": "string",
      "enum": [
        "direct",
        "group"
      ],
      "description": "Direct threads hide incoming attribution for all nested groups.",
      "default": "group"
    },
    "hasOlder": {
      "type": "boolean",
      "description": "Controls whether the chat thread older is shown or enabled; set it when that state applies.",
      "default": false
    },
    "loadingOlder": {
      "type": "boolean",
      "description": "Show older-message loading feedback in chat thread; enable it while fetching previous history.",
      "default": false
    },
    "children": {
      "x-kit": "node"
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape."
    },
    "id": {
      "type": "string"
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true,
  "required": [
    "messageIds"
  ]
}
```

### Events

```json
[
  {
    "name": "onLoadOlder",
    "payload": {
      "type": "object",
      "properties": {},
      "additionalProperties": false
    }
  },
  {
    "name": "onKeyDown",
    "payload": {
      "x-kit-unsupported": "KeyboardEvent<HTMLDivElement> contains browser objects; bind the event in the app."
    }
  }
]
```

## Candidates

- `chat-thread/bubble-states` — Delivery states, retry, deleted, unsupported and unavailable content, and a prepared reply that was not sent. (documented: Prop onOpen is not settable; use component events/actions.)

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire standard events in the app. Standard attributes are accepted but omitted from this contract.
- `onLoadOlder` — Event handlers are not settable props; use component events/actions with an app binding.
- `onKeyDown.payload` — KeyboardEvent<HTMLDivElement> contains browser objects; bind the event in the app.
- `onKeyDown` — Event handlers are not settable props; use component events/actions with an app binding.
