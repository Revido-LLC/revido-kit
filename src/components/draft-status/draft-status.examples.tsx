"use client";

import { defineExamples } from "../../lib/examples";
import { KitProvider } from "../../providers/kit-provider";
import type { DraftSyncStatus } from "../../lib/draft-sync";
import { DraftStatus } from "./draft-status";

export const { meta, examples } = defineExamples({
  component: "DraftStatus", category: "feedback", status: "stable",
  keyboard: ["The status text is announced politely. When Retry is shown, Tab reaches its button and Enter or Space retries saving."],
  description: "Quiet localized draft persistence state and retry action alongside any controlled editor.",
  whenToUse: ["Autosaving drafts with useDraftSync or an app-owned persistence controller.", "A prepared reply above a composer: `status=\"ready\"`."],
  whenNotToUse: ["Message delivery receipts — use ChatBubble status."],
  tokens: ["foreground-tertiary"], related: ["Editor", "ChatThread"],
  preview: () => <DraftStatus status="saved" />,
}, [
  { name: "States",
  description: "Compares the available states of DraftStatus. Use it for autosaving drafts with useDraftSync or an app-owned persistence controller.", render: () => <div className="flex flex-col gap-2">{(["loading", "saving", "saved", "offline", "error", "conflict"] as DraftSyncStatus[]).map(status => <DraftStatus key={status} status={status} onRetry={() => {}} />)}</div>, code: `<DraftStatus status={sync.status} onRetry={sync.retry} />` },
  { name: "Prepared reply",
  description: "A reply was prepared and waits for a person: it says so, and that nothing was sent. Put it first in the `header` of an EditorComposer.", render: () => <DraftStatus status="ready" />, code: `<DraftStatus status="ready" />` },
  { name: "Dutch",
  description: "Shows dutch with DraftStatus. Use it for autosaving drafts with useDraftSync or an app-owned persistence controller.", render: () => <KitProvider motion={false} locale="nl-NL" messages={{ "Saved": "Opgeslagen", "Saving…": "Opslaan…", "Loading draft…": "Concept laden…", "Offline · retrying": "Offline · we proberen het opnieuw", "Not saved · retry": "Niet opgeslagen · opnieuw proberen", "Retry": "Opnieuw proberen" }}><DraftStatus status="offline" onRetry={() => {}} /></KitProvider>, code: `<KitProvider locale="nl-NL" messages={{ "Saved": "Opgeslagen", "Saving…": "Opslaan…", "Loading draft…": "Concept laden…", "Offline · retrying": "Offline · we proberen het opnieuw", "Not saved · retry": "Niet opgeslagen · opnieuw proberen", "Retry": "Opnieuw proberen" }}>
  <DraftStatus status={sync.status} onRetry={sync.retry} />
</KitProvider>` },
]);
