---
"@revido/kit": minor
---

Add maps in an optional entry, `@revido/kit/map`. `MapProvider` takes your Google Maps key and map ID, `MapView` shows the map with `MapMarker`, `MapRoute` and live traffic, `MapPinPicker` lets someone choose one exact point, also with areas shown for reference, and `MapSplit` puts a list next to a map, or one at a time behind a switch on small screens. No extra package is needed, and apps that do not import the entry ship none of it. Without a key, maps show a "not set up" state, and `useMapStatus` tells you when a map cannot be shown. The components are beta.
