---
"@revido/kit": patch
---

`SegmentedControl` no longer spills past its container when the options are wider than the room available. The track now scrolls sideways with no scrollbar, fades the edge (or both edges) that hides more options, and scrolls the selected option into view inside the track without moving the page. While it scrolls, focus rings are drawn inside each option so the scroll edge cannot clip them. A track whose options fit is unchanged: no scroll container, no fade, and the same classes as before.

The Avatar "Image with fallback" example now fails its image with an undecodable inline image in place of `/nonexistent.jpg`, so pages that render the example no longer send a request that 404s. The example's code is unchanged.
