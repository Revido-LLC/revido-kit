---
"@revido-llc/kit": patch
---

Record surfaces only link to, open or copy a safe href (an in-app path or http(s)). A record whose href is anything else, such as javascript: or data:, behaves exactly like a record with no link. The check is shared with InlineRichText.
