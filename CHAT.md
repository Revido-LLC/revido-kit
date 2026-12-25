# Chat conversations

The family is transport independent: the application owns message persistence,
authorized media URLs, read cursors, sending/retry and rich-text conversion.
All components and the grouping helper below are exported by `@revido/kit`.
The [ChatThread examples](https://kit.revido.co/components/chat-thread) show English and Dutch conversations.

For email, use `EmailMessage` and `EmailThread` instead of a bubble. An email and a
`ChatMessageGroup` can follow each other in one timeline.

## Draft persistence

`useDraftSync<T, Version>` and the framework-independent `createDraftSync` are
exported from the root entry alongside `DraftStatus`. They manage transport;
the app owns the editable value, storage, authorization, merging, and send.
Keep local `setState` immediate and call `sync.update(value)` after each edit.
Neither a pending initial load nor a failed save should disable the editor.
Place `DraftStatus` in `EditorComposer.footer.left` or beside a
`ChatComposerShell`; both composer components remain layout/editor primitives.

```tsx
const sync = useDraftSync<string, number>({
  key: conversationId,
  debounceMs: 500,
  load: async ({ key, signal }) => {
    const draft = await transport.load(key, { signal });
    return draft ? { value: draft.body, version: draft.version } : null;
  },
  onLoad: (remote, { dirty, currentValue }) => {
    if (!dirty) setBody(remote ?? "");
    else {
      // The application decides whether to merge or show a comparison.
      const merged = mergeDraft(remote ?? "", currentValue ?? "");
      setBody(merged);
      sync.update(merged);
    }
  },
  save: async (body, { key, signal, version }) => {
    const result = await transport.save(key, { body, expectedVersion: version, signal });
    return { version: result.version };
  },
  onConflict: async (error, { value }) => {
    // HTTP 409 pauses; fetch the server base and let the app resolve divergence.
    const resolution = await resolveConflict(error, value);
    if (resolution) {
      sync.setVersion(resolution.version);
      sync.update(resolution.value);
      sync.retry();
    }
  },
});
const onChange = (body: string) => { setBody(body); sync.update(body); };
// In a composer metadata row:
<DraftStatus status={sync.status} onRetry={sync.retry} />;
// Before send, flush waits for the latest queued value; failures reject.
await sync.flush();
```

`load({ key, signal })` returns `{ value, version? } | null`; `save(value,
{ key, signal, version })` returns `{ version? } | void`. A successful initial
load is required before the first write, preventing creation over an unknown
server draft. `onLoad` always runs, including after edits; its context exposes
`dirty` and the latest `currentValue`. The version is adopted before `onLoad`.
Call `pause(error?)` for divergence found during reconciliation, or throw an
HTTP-shaped error from load. `setVersion` changes the next save's base without
dropping pending edits. A 409 from load or save pauses automatic retries;
`onConflict` receives the queued value when one exists. The app owns 409 merge
and comparison UI. `retry` explicitly resumes the paused operation.

Debounce defaults to 500ms. One transport request runs at a time; intermediate
edits coalesce into the latest value and a save's returned version feeds the
next save. Fetch `TypeError` failures and errors with numeric `status` or
`statusCode` of 429/5xx retry after 1s, 2s, 4s, up to 30s. `retryBaseMs`,
`retryMaxMs` and `shouldRetry(error)` customize this policy. Other errors pause
until explicit retry. New typing preserves a retry backoff. Offline browser
events pause requests and reconnect resumes; optimistic edits stay queued.

`flush(): Promise<void>` skips debounce, waits for the current request and all
newer queued edits, and rejects a failed load/save, paused conflict or offline
state so send flows can handle failure. `discard()` cancels pending work and
aborts/ignores an active save after the app confirms send/clear; call it only
when that revision is still current. Unmount/key changes abort transport and
ignore late results. This is in-memory transport coordination, not durable
offline storage: retain drafts in app storage when they must survive reload.
The hook refreshes callbacks/options after each commit within that key.
Outside React, call `controller.start()` / `controller.stop()`
and subscribe/getSnapshot to observe state.

`DraftStatus` accepts `status` (`loading`, `saved`, `saving`, `offline`, `error`,
`conflict`) and optional `onRetry`. Its polite status region uses provider
messages: `Loading draft…`, `Saved`, `Saving…`, `Offline · retrying`,
`Not saved · retry`, and `Retry`. Conflict comparison remains app-owned.
For Dutch pass `Concept laden…`, `Opgeslagen`, `Opslaan…`,
`Offline · we proberen het opnieuw`, `Niet opgeslagen · opnieuw proberen`,
and `Opnieuw proberen` respectively through `KitProvider.messages`.

| API | Key props / result |
|---|---|
| `groupChatMessages(messages, options)` | `locale`, `timeZone`, `now`, `groupGapMs` (300000), `messages` catalog, optional `compareTiebreak`. Returns `{ key, label, groups: [{ key, senderId, direction, items }] }[]`. |
| `ChatThread` | `variant="direct|group"` (default group), `messageIds`, `children`, `className` (bounded height), `hasOlder`, `onLoadOlder`, `loadingOlder`, `aria-label`. DOM `ref`/props target the scroll log. |
| `ChatMessageGroup` | `direction="in\|out"`, `sender`, `avatarSrc`, `showSender` (true), `originLabel`, `children`. |
| `ChatBubble` | `messageId`, `sender`, `time`, optional ISO `dateTime`, `direction="in\|out"`, `position="single\|first\|middle\|last"`, `text` or `children`, `status`, `edited`, `onRetry`, `quote`, `onQuoteClick`, `reactions`, `attachments`, `deleted`, `unsupported`, `actions`, `bodyClassName`, `highlighted`, `selected`, `onReactionClick`, `aria-label`. |
| `ChatDaySeparator` | `children` (localized group label); sticky centered pill. |
| `ChatUnreadDivider` | `count`; optional `children` and `aria-label` override the generated count phrase. |
| `ChatSystemNotice` | `children` (consumer-localized event sentence). Put it between groups. |
| `ChatComposerShell` | `top` (reply/edit context), `leading`, `editor`, `trailing`; layout only, sticky and safe-area aware. Put it beside the thread in a bounded flex column. |

## Ordering and day boundaries

A `ChatMessage` has `id`, `timestamp` (ISO string, epoch milliseconds or Date),
`senderId`, `direction` (`in`, `out`, `system`) and optional `tiebreak` (number or
lexically sortable string). Extra fields are retained with their generic type.
Use offset-bearing ISO timestamps, not ambiguous local wall-clock strings.
The helper never mutates inputs. It orders by timestamp, then `tiebreak` (or the
provided comparator), then original index. Use one tiebreak type per transport;
missing or equal tiebreaks retain stable input order. Pass unique message IDs.

Adjacent messages group only if sender and direction match and the gap is at
most `groupGapMs`. System notices always create a separate group. Calendar
midnight in `timeZone` splits groups even when the time gap is tiny. Today and
Yesterday use the Kit catalog; the previous six days use Intl weekday names;
older/future days use Intl dates (including the year when different). Calendar
date arithmetic handles both DST transitions. Invalid dates, timezones or
negative/nonfinite gaps throw `RangeError`. Pass an explicit `now` for deterministic
SSR, tests and replays; options default to en-US and the runtime's local zone.

```tsx
const sections = groupChatMessages(messages, {
  locale: "nl-NL", timeZone: "Europe/Amsterdam", now,
  messages: { Today: "Vandaag", Yesterday: "Gisteren" },
});
// Render each section's separator, each sender group, then each item.
// position = one item ? "single" : first ? "first" : last ? "last" : "middle".
```

## Message content

Bubbles deliberately have no tails: logical adjoining corner radii communicate
grouping without detached wedges or translucent fill seams in light, dark or RTL.
`ChatMessageGroup` reserves 4px between articles, including each article's in-flow
reaction chips and retry row. Outgoing retry aligns with the bubble's inline end.
Use 12–16px between groups (the examples use `space-y-4`).

Keep each day's separator inside its day section, followed by the groups and
notices in normal flow. The separator reserves only its compact padded row. Its pill is opaque; the
rest of the sticky row is transparent and ignores pointer events so it does not
cover or block bubble actions.
Do not absolutely position the pill or pull the following notice/divider upward.

`text` preserves line breaks and safely linkifies HTTP(S) URLs. Its renderer is
an inline span with no paragraph margins, body margin or minimum height. An
invisible inline metadata reservation keeps short messages on one line; the
visible time/edited/ticks sit at the logical end of the final line, wrapping only
when the reservation does not fit. Long words wrap safely, including in RTL.
Rich `children` may contain blocks, so their metadata uses a compact separate row.
Use `bodyClassName="[&_p]:m-0"` to remove paragraph margins from a rich renderer,
or style its own composition. Do not force block children into the plain-text
inline layout. Attachment captions use the same text reservation; media remains
in its own block. Rich content is a
slot: import `EditorReadOnly` from `@revido/kit/editor` and
`fromWhatsAppMarkup` from `@revido/kit/editor/codec`. The core chat exports do
not import the editor engine. Supply a plain `text` summary or `aria-label` for
rich content so the article's accessible name includes its body.

Delivery `status` is `sending` (clock), `sent` (single tick), `delivered` (double
tick), `read` (accent double tick) or `failed` (retry icon). Every state has an
accessible text name; failed messages show an accessible retry action when
`onRetry` is supplied. Deleted/unsupported placeholders suppress original body,
quotes, attachments, reactions and hover actions.

`quote={{ messageId, sender, text }}` shows a single-line snapshot;
`onQuoteClick(messageId)` lets the app load/scroll/focus the original message.
`reactions={[{ emoji, count, selected, onPress }]}` renders accessible toggle
chips, or static badges when no callback is supplied. Nonpositive counts are hidden.
Hover actions are absolutely positioned without reflow, visible on hover or focus; provide named Kit buttons or menus in `actions`.

Attachment forms (all have stable `id`):

- `{ kind: "image", src, alt, onOpen? }`: a grid of one to four images. Supply a
  separate bubble for additional images. Broken URLs show the unavailable state.
- `{ kind: "document", name, size?, onOpen? }`: filename, icon and formatted size.
- `{ kind: "audio" | "video", label, children?, unavailable? }`: consumer player,
  voice note or video-thumbnail slot. Without content it shows unavailable media.
- `{ kind: "unavailable", label? }`: an explicit expired/missing media state.

## Scrolling and accessibility

Keep `messageIds` in the same ordered sequence as the rendered content, including
system notices. Updating existing content does not count as an arrival. Appends
after the previous final ID count as new; prepends do not. A disjoint ID set
resets the thread. Mount with a React `key={conversationId}` when switching
conversations that share message IDs, or when the loaded history is empty.
The application must discard stale data responses from its own fetching layer.

The thread starts pinned to the bottom and follows incoming content/media resizes
while within 48px of the bottom. When reading older messages, it preserves the
first visible article's pixel offset across prepends and resizes. The pure scroll
math has separate tests; simultaneous prepends and appends use the DOM anchor,
not the entire height delta. A floating Jump to latest counts arrivals and returns
focus to the final article. Scrolling back to the bottom clears the count.
History loads through the top button; pending requests disable repeat activation,
and rejection exposes a localized retry label. The consumer may also supply
`loadingOlder` for externally managed fetching. Set it while loading initial
history into an empty thread too, so that population is not announced as live
arrivals. A history request returning no messages still allows the first later
live message to be announced.

The scroll container is a named `role="log"` with `aria-live="off"`; a separate
polite live region announces only new arrival counts. This avoids re-announcing
prepended history or speaking each receipt update. Articles have sender, time,
body summary and delivery state in their accessible name. Up/Down and Home/End
move a roving focus between message articles; nested links, menus, player controls
and editors retain their normal keys. All scroll adjustments are instant and
respect reduced motion. Directional styles use logical properties for RTL.

### Long histories

Messages intentionally remain mounted, including above 300 items. Rich bodies,
image grids and consumer players have variable heights; quoted-message focus,
reading through the log with a screen reader, browser search/copy and stable
scroll anchors depend on that DOM. Generic fixed-row windowing compromises those
behaviors. Use `onLoadOlder` to fetch bounded pages and paginate exceptionally long
archives. A consumer that needs thousands of loaded rows can build a measured,
accessible virtualization adapter; the Kit does not silently unmount history.

## Actions, reactions and composer context

`ChatThread variant="direct"` hides incoming avatar/name attribution for every
nested group, including groups with `showSender`. The default `group` retains
the per-group setting and outgoing origin labels.

```tsx
const anchor = useRef<HTMLElement>(null);
<ChatBubble ref={anchor} messageId="m1" sender="Jan" direction="in"
  time="17:57" text="See you tomorrow" highlighted={jumpedTo === "m1"}
  selected={selectedIds.has("m1")} onReactionClick={showReactionDetails}
  actions={<ChatMessageActions onReact={() => setPickerOpen(true)}
    onReply={reply} replyShortcut onEditShortcut={edit}
    items={[{ id: "copy", label: "Copy", onPress: copy },
      { id: "delete", label: "Delete", tone: "danger", onPress: remove,
        disabled: locked, disabledReason: "Message is locked" }]} />} />
<ChatReactionPicker triggerRef={anchor} isOpen={pickerOpen}
  onOpenChange={setPickerOpen} value={myReaction}
  onChange={emoji => { setMyReaction(emoji); setPickerOpen(false); }} />
<ChatComposerShell top={<ChatReplyPreview sender="Jan" text="See you tomorrow"
  media="image" onCancel={cancelReply} />} editor={editor} />
```

`ChatMessageActions` has quick React/Reply buttons and consumer-owned `items`
(`id`, `label`, `onPress`, `disabled`, `disabledReason`, `tone`, `shortcut`,
`leading`). `reactDisabled`/`replyDisabled` and their `*DisabledReason` props
explain unavailable quick actions. Explicit `reactLabel`, `replyLabel`,
`moreLabel` and `aria-label` override the catalog. Tab after focusing the bubble
reaches the actions; the absolutely positioned toolbar never shifts content.
Opt-in `replyShortcut` (R) and `onEditShortcut` (E) run only on the focused article,
ignoring nested controls, modifiers and composition. On touch a 500ms hold opens
a Kit Menu with the same quick and consumer actions. Movement, release and
pointer cancellation cancel the hold. Disabled reasons remain visible in menus
on touch, with tooltips on desktop.

`ChatReactionPicker` accepts Popover props, `value`, `onChange`, configurable
`emojis` and `emojiList`. The six default quick reactions open More
emoji in a nested anchored popover with 36 common emoji and English/Dutch names;
search matches both. Escape closes the grid first, then the quick row.
Choosing the selected emoji calls `onChange(null)` to remove it. Emoji names
follow provider locale (`en` fallback, `nl`); other languages can supply their
own `emojiList` entries. No external emoji assets, requests or editor dependency.

`ChatReplyPreview variant="reply|edit"` defaults to reply. Pass `sender`, `text`,
optional `media="image|video|audio|document"` and `onCancel`. `label` and
`cancelLabel` override localized heading and cancel copy. A snippet is always a
single truncated line. Editing uses “Editing message” and “Cancel editing”.

`highlighted` flashes the bubble (a static outline with reduced motion); clear
then set it again to replay a quote jump. `selected` adds a persistent visual
ring; selection storage and semantics belong to the consumer's multi-select UI.
`onReactionClick(reaction)` makes chips interactive when a reaction does not
supply its own `onPress`; that per-reaction callback takes precedence.
