# Motion fixes: what was built

Branch `feat/motion-audit-fixes`, on top of `feat/kit-0370`. Row numbers are those of [motion.md](motion.md).

"Before" is the base branch, "after" is this branch. Both were measured the same way: the fixture pages in `e2e/fixture`, headless Chromium at 60 Hz. The audit measured an older commit, so its numbers can differ. No iPhone, Android phone or Safari was used.

## Per row

| Row | Status | Before | After |
|---|---|---|---|
| 1. Sheet, clicks after closing | Built | Clicks at 0, 100, 200 and 300 ms after Escape were all lost | All four land. The sheet still slides out for about 378 ms |
| 2. Lowest `motion` | Built | 14.9.1 | 14.14.0. Version 15 stays allowed, and `smoke/next` still tests it. No difference measured between 14.9.1 and 14.14.0: in both, the browser moves Sheet and Peek |
| 3. Disclosure closing | Built | 208 px in one frame | 15 positions over 255 ms, biggest step 48 px. Reversed at 90 ms it goes on from 93 px |
| 4. Sheet grabber | Already on the base | - | Its tests pass. No change needed |
| 5. Popover, menu, select, combo box, date picker, tooltip, editor, recipient field | Built | Closed at opacity .46: jumps to 1, then fades. Gone after 202 ms | .46 → .23 → .09 → 0. Gone after 152 ms |
| 6. Dialog and image viewer | Built | Closed at opacity .46: rises to 1, then disappears. Gone after 161 ms | .46 → .14 → .03 → 0. Gone after about 70 ms |
| 7. Calendar, key held | Built | Opacity falls to 0 with every month | Stays at 1 |
| 8. Sheet without a backdrop | Built | Focus on `body` after Escape | Focus on the button that opened it |
| 9. Sidebar folding | **Not changed, see below** | - | - |
| 10. CommandDialog | Already on the base | - | Still opens and closes at once, also with the new dialog motion |
| 11. Fixed element in a `Reveal` | Built | Bottom at 945 px instead of 900 px | 900 px |
| 12. Staggered entrance | Built | Items 9 and 10 start at 0 ms | They start at 420 ms, with item 8 |
| 13. TopProgressBar restarted | Built | Runs back from 1 to .08 in 15 steps | At .08 at once |
| 14. BulkActionBar | Built | Closed at opacity .26: jumps to 1 | Fades on from where it was |
| 15. Tabs pill, key held | Built | Up to 165 px behind, in 44 of 57 frames | 0 px behind |
| 16. Chat highlight, reduced motion | Built | Outline never goes away | The ring stands still, and is gone after 1.5 s |
| Accordion | Built | 192 px in one frame, both ways, and 16 px left when closed | 16 positions, biggest step 48 px, 0 px left |
| CollapsibleCard | Built | 249 px in one frame | 16 positions over 247 ms, biggest step 57 px. The body still unmounts, now once it has closed |

Buttons have no press scale. There are no new design tokens.

## Row 9: why the sidebar stays as it is

It was built and compared at 4× slowdown.

| Version | Lost frames, 60 rows | Lost frames, 200 rows |
|---|---|---|
| Today | about 9 | about 16 |
| Page moves in one step | 2-4 | 4-8 |
| Panel slides over the page | 3-9 | 5-14 |

Fewer frames are lost, but it looks worse. The page jumps about 170 px in one frame. While unfolding, an empty gap opens first; while folding, the panel covers the page title. Pictures: [folding](motion/sidebar-fold.png), [unfolding](motion/sidebar-unfold.png).

## Found on the way

- **Layers that never went away.** On touch, a popover closed right after opening stayed on the page, invisible. The fix as written in the audit did this too. Layers now have no transition until React Aria shows them, and nothing stays behind.
- **Focus with a screen reader click.** On the base, focus never moved into a popover or menu opened by a click without a pointer, as screen readers do. Now it does.
- **Opened again while closing.** Focus stayed outside the sheet or dialog, so Escape did nothing. It now moves back in.

## Good to know

- Dialogs and images now fade out in 120 ms. Before, they disappeared at once. The page takes clicks during the fade.
- `className` on `AccordionContent` now goes on the padded content inside the moving panel. With padding on the panel itself, it could not close to 0 px. The props are the same, but an app that styles the panel through it will notice.
- Selects, date pickers and tooltips never had the 4 px slide and still do not. Popovers and menus keep it.
- The keyboard check for rows 7 and 15 uses a private path of `react-aria`, because the package does not publish that function. The Kit pins the exact version.
- `playground/` was still on `motion` 14.0.0, below the new minimum, so it moved too.
- `tw-animate-css` is still a dependency, but the Kit's own classes no longer use it. Apps may.
- `src/generated` was not rebuilt or committed.

## Checks

Run here: the type check passes, `overlay-motion.spec.ts` passes (59 tests) and `motion-and-touch.spec.ts` passes (21 tests). The two specs ran just before the last base merge, which only touched the sidebar and the site; CI ran them again after it and they pass there too.

CI on `7b8e9c2e` ([run](https://github.com/Revido-LLC/revido-kit/actions/runs/51859606289)) is red. No failure left comes from this branch:

| Job | Result | Why |
|---|---|---|
| `pr-kit-static` | Fails | `src/generated` is rebuilt at the end, as planned |
| `pr-kit-test (4)` | Fails | 3 recipient field chip tests, which fail on the base too |
| `pr-kit-e2e (2)` | Fails | 3 tests in `recipients.spec.ts`, which fail on the base too |
| `site` | Fails | "editor previews are usable" (12 px text instead of 13 px) and "no preview collapses to a sliver" (map directions). Both also fail on the base when run by hand; CI on the base stopped before them |
| `pr-kit-smoke` | Passes on the second try | See below |

The first try of `pr-kit-smoke` failed because the country list was closed again right after it opened. In a stress test the list got lost in 6 of 18 tries on the base and 6 of 18 here, so this test can fail now and then with or without this branch.

Checks that described the old motion now describe the new one: unit tests of accordion, calendar, dialog, tabs and segmented control, the menu test in `smoke/kit.spec.ts`, and the list of variables React Aria sets.
