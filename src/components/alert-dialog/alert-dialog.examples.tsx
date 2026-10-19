"use client";

import { defineExamples } from "../../lib/examples";
import { Button } from "../button/button";
import { DialogTrigger } from "../dialog/dialog";
import { AlertDialog } from "./alert-dialog";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const { meta, examples } = defineExamples(
  {
    component: "AlertDialog",
    category: "overlays",
    status: "stable",
    description: "Confirmation dialog (role alertdialog) with a required title and description; `danger` for irreversible actions.",
    whenToUse: [
      "Before an irreversible or costly action: delete, send to client, revoke access.",
      "When the user must explicitly choose before continuing.",
    ],
    whenNotToUse: [
      "Undoable actions — do it, then offer Undo in a toast.",
      "Forms or multi-step tasks — use Dialog.",
    ],
    keyboard: [
      "Escape — cancel",
      "Tab — move between Cancel and Confirm (Cancel is focused first)",
      "Hold to confirm: hold Space or Enter on the confirm button for the full duration; release early to cancel",
    ],
    tokens: ["popover", "overlay", "destructive-subtle", "z-confirmation"],
    related: ["Dialog", "Button", "HoldToConfirmButton", "Toaster"],
    preview: () => (
      <DialogTrigger>
        <Button variant="danger" size="sm">Delete project</Button>
        <AlertDialog danger title="Delete project?" description="Its tasks and files will be removed. This can't be undone." confirmLabel="Delete" />
      </DialogTrigger>
    ),
    controls: {
      danger: { type: "boolean", default: true },
      holdToConfirm: {
        type: "boolean",
        default: false,
        description: 'Require holding the confirm button (`confirmMode="hold"`)',
      },
      holdDurationMs: { type: "number", default: 1200, min: 300, max: 5000, step: 100, description: "Hold time in ms (hold mode)" },
      title: { type: "text", default: "Delete this project?" },
    },
    playground: ({ danger, holdToConfirm, holdDurationMs, title }) => (
      <DialogTrigger>
        <Button variant={danger ? "danger" : "primary"}>{danger ? "Delete" : "Publish"}</Button>
        <AlertDialog
          title={title}
          description="Its tasks, files and time entries are removed for everyone. This can't be undone."
          danger={danger}
          confirmMode={holdToConfirm ? "hold" : "click"}
          holdDurationMs={holdDurationMs}
        />
      </DialogTrigger>
    ),
    playgroundCode: ({ danger, holdToConfirm, holdDurationMs, title }) => {
      const attrs = [
        danger && "danger",
        `title=${JSON.stringify(title)}`,
        `description="Its tasks, files and time entries are removed for everyone. This can't be undone."`,
        holdToConfirm && 'confirmMode="hold"',
        holdToConfirm && holdDurationMs !== 1200 && `holdDurationMs={${holdDurationMs}}`,
        "onConfirm={deleteProject}",
      ].filter(Boolean);
      return `<DialogTrigger>
  <Button variant="${danger ? "danger" : "primary"}">${danger ? "Delete" : "Publish"}</Button>
  <AlertDialog
${attrs.map((a) => `    ${a}`).join("\n")}
  />
</DialogTrigger>`;
    },
  },
  [
    {
      name: "Destructive",
      description: "Danger confirm, Cancel focused, never closes on backdrop click.",
      render: () => (
        <DialogTrigger>
          <Button variant="danger">Delete project</Button>
          <AlertDialog
            danger
            title="Delete Website redesign?"
            description="Its 48 tasks and all time entries are removed for everyone. This can't be undone."
            confirmLabel="Delete project"
          />
        </DialogTrigger>
      ),
      code: `<DialogTrigger>
  <Button variant="danger">Delete project</Button>
  <AlertDialog
    danger
    title="Delete Website redesign?"
    description="Its 48 tasks are removed for everyone. This can't be undone."
    confirmLabel="Delete project"
    onConfirm={deleteProject}
  />
</DialogTrigger>`,
    },
    {
      name: "Hold to confirm",
      description:
        'confirmMode="hold": press and hold the confirm button (mouse, touch, or Space/Enter) until the fill completes. Releasing early cancels. For irreversible actions where a stray click must not be enough.',
      render: () => (
        <DialogTrigger>
          <Button variant="danger">Delete project</Button>
          <AlertDialog
            danger
            confirmMode="hold"
            title="Delete Website redesign?"
            description="Its 48 tasks and all time entries are removed for everyone. This can't be undone."
            confirmLabel="Delete project"
          />
        </DialogTrigger>
      ),
      code: `<AlertDialog
  danger
  confirmMode="hold"
  holdDurationMs={1200} // default
  title="Delete Website redesign?"
  description="Its 48 tasks are removed for everyone. This can't be undone."
  confirmLabel="Delete project"
  onConfirm={deleteProject}
/>`,
    },
    {
      name: "Async confirm",
      description: "Return a promise from onConfirm: the button shows a spinner and the dialog closes when it resolves.",
      render: () => (
        <DialogTrigger>
          <Button>Send proposal</Button>
          <AlertDialog
            title="Send proposal to Acme?"
            description="The client gets an email with a link to review and sign."
            confirmLabel="Send"
            onConfirm={() => wait(1200)}
          />
        </DialogTrigger>
      ),
      code: `<AlertDialog
  title="Send proposal to Acme?"
  description="The client gets an email with a link to review and sign."
  confirmLabel="Send"
  onConfirm={() => sendProposal(id)}
/>`,
    },

    { name: "Literal anatomy", description: "Static component anatomy; bind events in the consuming app.", render: () => (<DialogTrigger><Button variant="danger">Delete draft</Button><AlertDialog title="Delete draft?" description="This draft will be removed." danger onConfirm={() => {}} /></DialogTrigger>), code: "<AlertDialog title=\"Delete draft?\" description=\"This draft will be removed.\" danger />" },
  ],
);
