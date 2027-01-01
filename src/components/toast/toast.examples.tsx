"use client";

import { defineExamples } from "../../lib/examples";
import { ExampleMatrix } from "../../lib/example-matrix";
import { Button } from "../button/button";
import { toast, Toaster } from "./toast";

const KINDS = ["message", "success", "error", "info", "warning"] as const;

/** Each live example owns a Toaster id, so hub previews never double up with the app's Toaster. */
const PLAYGROUND = { toasterId: "kit-toast-playground" };
const KINDS_ID = { toasterId: "kit-toast-kinds" };
const UNDO_ID = { toasterId: "kit-toast-undo" };
const ROOT_ID = { toasterId: "kit-toast-root" };

export const { meta, examples } = defineExamples(
  {
    preview: () => (
      <>
        <Toaster id="kit-toast-preview" />
        <Button variant="outline" size="sm" onPress={() => toast.success("Project saved", { toasterId: "kit-toast-preview" })}>Show toast</Button>
      </>
    ),
    component: "Toaster",
    category: "feedback",
    status: "stable",
    description: "Bottom-center toasts (sonner) on the popover surface; call `toast()` from anywhere.",
    whenToUse: [
      "Brief confirmation of something the user just did (saved, sent, archived).",
      "Offering Undo instead of asking for confirmation.",
    ],
    whenNotToUse: [
      "Errors the user must act on — show them inline or in an AlertDialog.",
      "Persistent state — use a banner or empty state.",
    ],
    keyboard: ["Alt+T — focus the toast region", "Tab — reach toast actions"],
    tokens: ["popover", "border", "shadow-popover", "radius-card", "z-toast"],
    subcomponents: ["toast"],
    related: ["AlertDialog"],
    controls: {
      kind: { type: "select", options: KINDS, default: "success" },
      message: { type: "text", default: "Project saved" },
    },
    playground: ({ kind, message }) => (
      <>
        <Toaster id={PLAYGROUND.toasterId} />
        <Button
          variant="outline"
          onPress={() => {
            if (kind === "message") toast(message, PLAYGROUND);
            else toast[kind as Exclude<(typeof KINDS)[number], "message">](message, PLAYGROUND);
          }}
        >
          Show toast
        </Button>
      </>
    ),
  },
  [
    {
      name: "Kinds",
      description: "Mount <Toaster /> once in the root layout.",
      render: () => (
        <>
          <Toaster id={KINDS_ID.toasterId} />
          <ExampleMatrix label="Toaster kinds" rows={["Message", "Success", "Error"] as const} columns={["Notification"] as const}
            renderCell={(kind) => <Button variant="outline" onPress={() => {
              if (kind === "Message") toast("Link copied", KINDS_ID);
              else if (kind === "Success") toast.success("Proposal sent", { ...KINDS_ID, description: "Willow will get an email." });
              else toast.error("Couldn't save", { ...KINDS_ID, description: "Check your connection." });
            }}>Show toast</Button>} />
        </>
      ),
      code: `toast("Link copied");
toast.success("Proposal sent", { description: "Willow will get an email." });
toast.error("Couldn't save");`,
    },
    {
      name: "Undo",
      description: "Prefer undo over a confirm dialog for reversible actions.",
      render: () => (
        <>
          <Toaster id={UNDO_ID.toasterId} />
          <Button
            variant="outline"
            onPress={() =>
              toast("Task archived", { ...UNDO_ID, action: { label: "Undo", onClick: () => toast("Restored", UNDO_ID) } })
            }
          >
            Archive task
          </Button>
        </>
      ),
      code: `toast("Task archived", { action: { label: "Undo", onClick: restore } });`,
    },

    {
      name: "Toaster at the app root",
      description: "Mount one Toaster for the whole app, then call toast from any event handler.",
      render: () => (
        <>
          <Toaster id={ROOT_ID.toasterId} position="bottom-center" />
          <Button variant="outline" onPress={() => toast.success("Invoice INV-204 sent", ROOT_ID)}>Send invoice</Button>
        </>
      ),
      code: `// Once, near the app root
<Toaster position="bottom-center" />

// Then in any event handler
toast.success("Invoice INV-204 sent");`,
    },
  ],
);
