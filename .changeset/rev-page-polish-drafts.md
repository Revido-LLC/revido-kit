---
"@revido-llc/kit": minor
---

Draft P1–P6 of the Rev page polish, status **beta**. This changes the default user `Message` bubble from muted to a raised, bordered card. Before 1.0, consumer-visible default changes are minor releases.

**P5 consumer inventory:** Portal `apps/web/src/features/chat/components/message-bubble.tsx` renders the user turn for the full Rev page (`rev-page-client.tsx` via `chat-widget.tsx`), the floating and docked panel (`dashboard-layout.tsx` via `chat-widget.tsx`), and the embedded client-project Rev chat (`client-project-rev-chat.tsx` via `chat-widget.tsx`). `apps/web/src/features/brain-plans/components/plan-workspace.tsx` also renders `MessageBubble` and therefore receives the new user bubble. Kit's own `Message` and `Conversation` examples receive it. `ChatThread` and `ChatBubble` use separate components.

P1 adds a 36rem readable column, aligned composer footer and gutter-aware outline controls. P2 adds the brand mark, grouped turn Copy, inline identity and floating per-message actions. P3 adds opt-in conversation prose and lead. P4 adds a single overflow menu, compact bar layout and labelled, disabled sidebar rows. P6 adds catalog `shortLabel`, a `max-w-48` trigger, hover/focus grabber and warning-threshold context text. **P6 remains gated by approval of the inline chips and reasoning UI from Kit-first K4.** These drafts are for local dev packs and rendered UI review; they are not approved for merge or publication.
