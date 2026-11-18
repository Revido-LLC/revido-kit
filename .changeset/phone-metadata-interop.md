---
"@revido-llc/kit": patch
---

Importing the Kit no longer crashes Node scripts run through some CommonJS loaders (for example `tsx`). PhoneField's helpers built their country list on import from `libphonenumber-js/max`, which `require`s its metadata JSON; tsx returns that JSON as `{ default: data }`, so the library threw "not a valid metadata" before any component was used. The helpers now pass the `metadata.max` data explicitly to the `core` functions and unwrap a `{ default }` wrapper. Validation rules are unchanged (still the max metadata).
