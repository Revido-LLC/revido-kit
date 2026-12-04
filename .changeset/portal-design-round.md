---
"@revido/kit": minor
---

Sidebar: `SidebarAccount` is the signed-in person at the foot of a sidebar: one full-width row (avatar, name, a second line, a chevron) that opens its account menu above it, the avatar alone in the rail, and a spinner while `isPending`. `SidebarAction` is the app's one main action above the first group: a full-width primary button, an icon button with a tooltip in the rail, and it closes the phone sheet when pressed. Group headings are small uppercase labels (`text-2xs`, wide tracking) closer to their items, and a long heading wraps.

`StatCard` takes `pressable`: with a `StatCardAction`, the whole card is the link of the action (one tab stop, the action stays the accessible name) and its action underlines on hover. The label is `text-sm`, the value `text-2xl`, and the action is a plain link that no longer gets a button background on hover.

`ListView` takes `divided`: rows span their container with a line between them and no rounded corners, for a list that fills a card under its header (as a "Recent" card). `CardTitle` takes `size="large"` for the title of such a card.

`InlineStatus` keeps its icon on the first line of the text, so a status that wraps or sits next to larger text no longer has the icon off centre.
