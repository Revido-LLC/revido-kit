---
"@revido/kit": minor
---

`AgentBridge`, `KitRenderer` and the compose adapters no longer bring the whole component manifest into your app: they default to small generated ones with only what they read. `manifest` still accepts a full `KitManifest`, and `@revido/kit/manifest` is unchanged.

`useAgentTarget` also takes the declaration from `defineAgentActions` instead of a component name. Action names and handler arguments are then type-checked, so a misspelt action no longer waits until run time. Existing calls keep working.
