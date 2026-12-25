# Motion audit of Revido Kit

Audited code: `origin/feat/theme-parts-kit` at `2ad5ce7`. Read-only: no source file changed, no pull request.

## Summary

Most of the Kit's motion is sound. Four things are worth fixing first:

1. **A closing Sheet swallows clicks.** The page ignores clicks for about 0.36 s after a modal Sheet starts to close.
2. **Sheet and Peek stutter on a busy page.** The installed `motion` 14.0.0 moves them on the main thread. Version 14.14.0 fixes this for Peek and helps the modal Sheet less.
3. **Disclosure opens smoothly but closes in one jump.** Its closing animation runs, but unseen.
4. **The Sheet grabber does not follow the finger.** The sheet stays still until release.

## How it was measured

- Production builds of the real components on throwaway pages outside the repo, at 1280×900 (grabber: 390×844 with touch).
- Headless Chromium at 60 Hz, at normal speed and with the CPU slowed 4×. Key overlay and Disclosure checks were repeated in WebKitGTK 2.52.6, which is not iOS Safari.
- "Tested" means the fix was tried in a patched build or with injected CSS. "Untested" means it is reasoned from the code.
- Reference: `emilkowalski/skills` at `82d613b`, read only. "Judgement" marks a claim about feel without numbers.
- Choices made: fixes reuse the Kit's existing durations and easings, and add no tokens. The Kit's written decisions are challenged only where a measurement shows harm (rows 6, 7 and 10).

## 1. Findings, best impact for effort first

| # | Severity | Component | File:line | What a person notices | Measurement | Exact fix |
|---|---|---|---|---|---|---|
| 1 | HIGH | Sheet (modal) | `src/components/sheet/sheet.tsx:213-243` | They close a sheet, click the page, and nothing happens. | Clicks at 0, 100, 200 and 300 ms after Escape were all lost, on motion 14.0.0, 14.14.0 and 15.0.3, and in WebKit. The backdrop is invisible from about 192 ms, but the overlay stays about 357-371 ms. Focus returns after about 398 ms. | **Tested.** Fix A below. Clicks then land at 0, 100 and 200 ms, and the sheet still slides out. |
| 2 | HIGH | Peek, Sheet | `package.json:244,372` | On a busy page the panel appears in a few big jumps. | Peek, 4× slowdown with 90 ms tasks. 14.0.0: 4 positions shown, biggest step 366 px, longest freeze 100 ms. 14.14.0: 20 positions, 65 px, 17 ms. Modal Sheet gains less: 6 → 12 positions, freeze 117 → 100 ms. [Picture](motion/peek-busy-page.png) | **Tested.** Install `motion` 14.14.0 and set the peer range to `^14.14.0 \|\| ^15.0.0`. 14.2.0 introduced accelerated `x`/`y`; later 14.x releases fixed bugs in it. |
| 3 | HIGH | Disclosure | `src/components/disclosure/disclosure.tsx:182-196` | Opening glides, closing snaps: everything below jumps up. | Opening: 0 → 256 px over about 350 ms. Closing: 256 px in one frame, in both engines. React Aria hides the panel at once, so the inner animation runs unseen for about 310 ms. [Picture](motion/disclosure-collapse.png) | **Tested.** Fix B below. Closing is then smooth in both engines, and reversing at 90 ms continues from 225 px. |
| 4 | HIGH | Sheet grabber (bottom) | `src/components/sheet/sheet.tsx:249-279` | They drag the handle and the sheet does not move, so it feels broken. | A 150 px drag moves the sheet 0 px until release. A 60 px flick in 96 ms leaves it open. | **Tested.** Fix C below. The sheet follows 1:1, closes past 72 px or on the 60 px flick, and springs back from 50 px. Needs a phone check. |
| 5 | MEDIUM | Popover, Menu, Select, ComboBox, date picker, Tooltip | `src/lib/overlay.ts:10-14,22-28`; `src/components/select/select.tsx:62-66`; `src/components/date-picker/date-picker.tsx:117-121`; `src/components/tooltip/tooltip.tsx:89-90` | The layer grows from its own middle, not from its button. If closed while opening, it flashes to full strength first. | Origin is the centre (160 px 123 px on a 320×246 popover). At the first visible frame the corner by the trigger is off by 7.0/1.9 px (popover), 4.0/1.6 (menu), 2.3/5.4 (select) and 6.4/8.0 (date picker). Escape at about 54 ms: opacity jumps .77 → 1, then fades. At 126 ms the jump is only .97 → 1. [Picture](motion/popover-interrupted.png) | **Tested on Popover and Menu** (fade and zoom; the 4 px slide needs converting too, untested). Fix D below. Opacity then goes .77 → .59 and the corner stays put. |
| 6 | MEDIUM | Dialog, ImageViewer | `src/components/dialog/dialog.tsx:214-218,227-228`; `src/components/image-viewer/image-viewer.tsx:149,156` | Closed while still opening (an early Escape or a double-click), it keeps getting brighter and then vanishes. | Dialog, Escape at 50 ms: opacity rises .65 → .998 for up to 110 ms, then it is gone. Same in WebKit. ImageViewer uses the same code; its normal instant close was measured, the early close was not. | **Tested on Dialog.** Fix E below. Then .655 → .31 → .12 → 0. See "Both sides" below. |
| 7 | MEDIUM | Calendar | `src/components/calendar/calendar.tsx:617-620` | Holding Page Down makes the dates flicker and hard to read. | Every month change restarts from opacity 0. With the key held, the grid stays between .04 and .82 and never reaches full strength. | **Untested.** Skip the animation when React Aria's `getInteractionModality()` is `"keyboard"`; otherwise start at `opacity: [0.6, 1]`. |
| 8 | MEDIUM | Sheet (non-modal) | `src/components/sheet/sheet.tsx:281-319` | A keyboard user closes it and loses their place. | After Escape, focus is on `body` and never returns to the button. Peek returns it in 13.5 ms. This is a focus bug found while testing motion. | **Untested.** Remember `document.activeElement` on open. On close, focus it if focus was lost, as `src/components/peek/peek.tsx:272-274` does. |
| 9 | MEDIUM | Sidebar | `src/components/sidebar/sidebar.tsx:207` | On a slow computer, folding the sidebar beside a big table stutters. | Lost frames at 4×: 13 (60-row table), 17 (200 rows), 10 (120 kanban cards). At normal speed: 0 in all three. | **Tested for frames only.** Remove `transition-[width] duration-(--duration-base) ease-standard motion-reduce:transition-none` from the `aside`; keep it on the inner panel (`:226`). Lost frames fall to 2 and 6 for the tables. The page then moves in one step, so check the look first (judgement). |
| 10 | LOW | CommandDialog | `src/components/command/command.tsx:261-266`; `src/components/dialog/dialog.tsx:217,227` | A tool opened by shortcut many times a day fades in each time. | 180 ms fade and zoom. It does not block: the input has focus in its first frame and every key typed during the fade was kept. | **Untested.** Add an internal `animated={false}` to Dialog, used by CommandDialog, that leaves out both `animate-in` groups. Judgement: worth it because of how often it is used. |
| 11 | LOW | Reveal, `animate-enter` | `src/styles/utilities.css:116` | A fixed element inside a Reveal sits in the wrong place. | The finished animation keeps an identity transform. A fixed child's bottom was at 1019 px instead of 900 px. | **Untested.** Change the fill mode from `both` to `backwards`. |
| 12 | LOW | `animate-enter-stagger` | `src/styles/utilities.css:125-134` | In lists over 8 items, the ninth and later appear before the second. | Delays run 0, 60 … 420 ms, then 0 ms from item 9. | **Untested.** Add `& > :nth-child(n+9) { --enter-index: 7; }`. |
| 13 | LOW | TopProgressBar | `src/components/top-progress-bar/top-progress-bar.tsx:107-110` | If loading restarts while the bar fades, it runs backwards. | Width goes 1.00 → .56 → .34 → .22 → .08 over about 200 ms while fading back in. | **Untested.** Give the inner bar a `key` that increases with each new run, so it starts fresh. |
| 14 | LOW | BulkActionBar | `src/components/bulk-action-bar/bulk-action-bar.tsx:99-100` | Quickly selecting and clearing rows makes the bar flash. | Closed at 70 ms: opacity jumps .47 → 1. Reopened while closing: .53 → 0, then fades in again. | **Untested.** Replace the keyframes with `transition-[opacity,translate] duration-(--duration-base) ease-standard starting:opacity-0 starting:translate-y-2 motion-reduce:transition-none`, plus `opacity-0 translate-y-2` when closed. Raise `EXIT_MS` (`:14`) from 160 to 180 to match. |
| 15 | LOW | Tabs pill | `src/components/tabs/segment-indicator.tsx:126` | With an arrow key held, the pill trails behind the selected tab. | It trails 40-200 px, and up to 330 px on wrap-around. It settles about 150 ms after release. Selection and panel change at once. | **Untested.** Leave out the transition when `getInteractionModality()` is `"keyboard"`. |
| 16 | LOW | Chat highlight | `src/styles/utilities.css:102` | With reduced motion, the outline stays instead of going away. | It was still 2 px solid at 1.9 s, and lasts as long as the app keeps `highlighted` on. The normal ring is gone by about 1.5 s. | **Untested.** In reduced motion use `animation: kit-chat-highlight 1.5s steps(1, end)` and drop the outline: the ring holds still, then disappears. |

### Fixes in full

**A. Sheet (row 1).** Render this in place of `MotionModalOverlay`, without the literal `isOpen`:

```tsx
function PresentOverlay(props: ComponentProps<typeof MotionModalOverlay>) {
  const present = useIsPresent(); // from motion/react
  return <MotionModalOverlay isOpen={present} isExiting={!present} {...props} />;
}
// overlay: exit={{ "--sheet-overlay-opacity": 0, pointerEvents: "none" }}
// panel:   exit={{ ...OFFSCREEN[side], pointerEvents: "none" }}
```

**B. Disclosure (row 3).** Replace the `m.div` with a plain `div`, and give `DisclosurePanel` this class:

```
h-(--disclosure-panel-height) overflow-clip outline-none transition-[height]
duration-(--duration-slow) ease-emphasized motion-reduce:transition-none
```

**C. Grabber (row 4).** On `MotionModal`, for the bottom side only:

```tsx
drag="y" dragControls={dragControls} dragListener={false} dragMomentum={false}
dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0.05, bottom: 1 }}
onDragEnd={(_, info) => {
  if (info.offset.y > 72 || info.velocity.y > 500) requestSwipeClose();
}}
```

The grabber calls `dragControls.start(event)` on pointer down and no longer calls `setPointerCapture`.

**D. Popover family (row 5).** Replace `popoverMotion` with:

```
origin-(--trigger-anchor-point) transition-[opacity,scale]
entering:opacity-0 entering:scale-95 exiting:opacity-0 exiting:scale-95
motion-reduce:transition-none
```

- Keep each component's current duration, and use `ease-standard` everywhere.
- The `slide-in-from-*` classes in `popoverSurface` only work with keyframes. Replace them with `placement-bottom:entering:-translate-y-1` and its three siblings, and add `translate` to the transition list.
- `e2e/overlay-motion.spec.ts` expects `animationstart` events, so it must change too.

**E. Dialog and ImageViewer (row 6).** Use transitions here as well:

- Overlay: `transition-opacity entering:opacity-0 exiting:opacity-0`.
- Modal: add `transition-[scale] entering:scale-95 exiting:scale-95`.
- Keep `--duration-base` for entering, `exiting:duration-(--duration-fast)` for leaving, and `motion-reduce:transition-none`.
- `exiting:pointer-events-none` must be on the overlay **and** its children, because the children set `pointer-events-auto`. Without it, a click to reopen is swallowed.

### Both sides: Dialog has no exit animation on purpose

**For keeping it.** The code comment describes a real hazard: a cancelled keyframe animation can leave an invisible overlay that blocks every click. Today's version never stuck in 30 random open/close runs. The page is clickable at once, and focus returns in 13.5 ms.

**For changing it.** Transitions avoid that hazard. With the fix, 48 open/close cycles with real mouse and keys left nothing stuck and lost no focus. In WebKit, 8 cycles left nothing mounted. The page stayed clickable at 0, 40 and 90 ms.

**The cost.** Focus returns about 120 ms later. One edge case remains: if an app's own code focuses the trigger and reopens during those 120 ms, the dialog is visibly open but focus is outside it, so Escape does nothing. Cancel still works.

**Recommendation.** Make the change, with a test for fast open/close. If the team prefers no exit at all, the current behaviour is safe and only looks wrong when closed very early.

## 2. Candidates that turned out fine

| Candidate | Result |
|---|---|
| Button press scale (`button.tsx:22`) | Feedback already shows within 20 ms (brightness .9 and an inner shadow). A .97 scale would move each side 18.5 px on a full-width button and 0.4 px on an icon button. Do not add it (judgement); the documented rule that the visible size never changes is right. |
| Tooltips in a toolbar | After the first, the next tooltip is instant by mouse and by Tab: opacity and scale are 1 in every frame. |
| `ease-exit` | Used only for the top progress bar's 260 ms fade, which nobody waits for. Harmless (judgement). |
| Tabs pill by mouse | 180 ms, 0 lost frames at normal speed and 2 at 4×. Only the held key is an issue (row 15). |
| Step dots, light Disclosure | 0 lost frames at normal speed. 3 and 2 at 4×. |
| Command palette typing | No key lost during the animation. Only its frequency is in question (row 10). |
| Chat highlight, normal motion | One bubble's ring fades over 1.5 s. Only reduced motion needs work (row 16). |

Also checked and fine:

- **Sheet interruption:** Escape at 80 or 200 ms turns it around from where it is. Reopening does the same.
- **Peek:** clicks behind it land at 0, 100, 200 and 300 ms after closing.
- **Popover:** clicks on the page land at 0, 60 and 120 ms after Escape. Five quick toggles end in the right state.
- **Toasts:** two stacked and dismissed without a jump; instant with reduced motion.
- **Switch:** a double toggle turns around without a jump.
- **Progress ring:** about 180 ms. **Meter** and the **ImageViewer picture swap** are instant, with no height change.
- **Reveal:** does not replay when the page re-renders or items are added.
- **Reduced motion:** Dialog, Disclosure and BulkActionBar do not animate.

## 3. Places that do not animate but should

Only two:

1. **Accordion** (`src/components/accordion/accordion.tsx:239-245`). The panel snaps from 16 to 176 px while its chevron turns for 180 ms. Use the Disclosure class from fix B, and move the padding (`px-4 pb-4`, compact `px-3 pb-3`) to an inner `div`. That also removes 16 px of empty space a closed panel keeps today. Untested.
2. **CollapsibleCard** (`src/components/card/collapsible-card.tsx:123-145`). It snaps from 74 to 227 px. For the same movement, build it on the same React Aria panel; today it unmounts its content. Untested, and lower priority.

## 4. What needs a real phone

- **Grabber feel:** resistance, the 72 px and 500 px/s thresholds, and clashes with scrolling or the browser's own gestures.
- **Catching a sheet mid-opening:** inconclusive here. In both builds the sheet finished opening under the held finger.
- **iOS Safari:** all overlay fixes, and the bottom sheet with the address bar and keyboard moving. WebKitGTK is not a substitute.
- **120 Hz screens and a real graphics chip:** these tests drew in software at 60 Hz, so frame counts are for comparison only.
- **Button press under a finger:** whether the brightness change is visible.

## Not tested

- ListView row dragging, Slider, hold-to-confirm interruption, HoverCard, ComboBox filtering, FilePreview, streaming messages, the Conversation "jump to latest" scroll and the sidebar navigation pill.
- Conversation outline: code read, not measured.
- Kanban drag: the Kit ships no drag animation; the app supplies it.
- Tooltip and date picker with fix D, and ImageViewer with fix E.
