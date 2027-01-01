"use client";

import { useState } from "react";
import { defineExamples } from "../../lib/examples";
import { Button } from "../button/button";
import { DialogTrigger } from "../dialog/dialog";
import { AlertDialog } from "./alert-dialog";
import { useConfirm } from "./use-confirm";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function AskFirst() {
  const confirm = useConfirm();
  const [answer, setAnswer] = useState("");
  const remove = async () => {
    const isConfirmed = await confirm({ danger: true, title: "Delete this comment?", description: "It is removed for everyone. This can't be undone.", onConfirm: () => wait(600) });
    setAnswer(isConfirmed ? "Deleted" : "Kept");
  };
  return <div className="flex items-center gap-3"><Button variant="outline" onPress={() => void remove()}>Delete comment</Button><span role="status" className="text-body text-foreground-secondary">{answer}</span></div>;
}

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
    tokens: ["popover", "overlay", "destructive-subtle", "z-modal"],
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
      isConfirmDisabled: { type: "boolean", default: false, description: "Block confirmation until the caller validates the preview" },
    },
    playground: ({ danger, holdToConfirm, holdDurationMs, title, isConfirmDisabled }) => (
      <DialogTrigger>
        <Button variant={danger ? "danger" : "primary"}>{danger ? "Delete" : "Publish"}</Button>
        <AlertDialog
          isConfirmDisabled={isConfirmDisabled}
          title={title}
          description="Its tasks, files and time entries are removed for everyone. This can't be undone."
          danger={danger}
          confirmMode={holdToConfirm ? "hold" : "click"}
          holdDurationMs={holdDurationMs}
        />
      </DialogTrigger>
    ),
    playgroundCode: ({ danger, holdToConfirm, holdDurationMs, title, isConfirmDisabled }) => {
      const attrs = [
        danger && "danger",
        isConfirmDisabled && "isConfirmDisabled",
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
      name: "Asking from code",
      description: "`useConfirm` opens the same dialog without a trigger or an open state and answers true or false. Give `onConfirm` the work itself to keep the dialog open with a loading button until it is done. When the work fails the dialog stays open and says so; `onError` takes the error instead, for a message of your own.",
      render: () => <AskFirst />,
      code: `const confirm = useConfirm();

async function removeComment() {
  const isDeleted = await confirm({
    danger: true,
    title: "Delete this comment?",
    description: "It is removed for everyone. This can't be undone.",
    onConfirm: () => api.deleteComment(comment.id),
    onError: () => toast.error("Couldn't delete the comment. Try again."), // optional
    finalFocusRef: listRef, // optional: where focus goes when the button that asked is gone
  });
  if (isDeleted) toast.success("Comment deleted");
}`,
    },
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
      description: "Return a promise from onConfirm: the button shows a spinner and the dialog closes when it resolves. When it fails the dialog stays open and `onError` takes the error, for a message of your own.",
      render: () => (
        <DialogTrigger>
          <Button>Send proposal</Button>
          <AlertDialog
            title="Send proposal to Willow?"
            description="The client gets an email with a link to review and sign."
            confirmLabel="Send"
            onConfirm={() => wait(1200)}
          />
        </DialogTrigger>
      ),
      code: `<AlertDialog
  title="Send proposal to Willow?"
  description="The client gets an email with a link to review and sign."
  confirmLabel="Send"
  onConfirm={() => sendProposal(id)}
  onError={() => toast.error("Couldn't send the proposal. Try again.")}
/>`,
    },

    {
      name: "Leave without saving",
      description: "Name both buttons after what they do, so nobody has to work out what Cancel would cancel.",
      render: () => (
        <DialogTrigger>
          <Button variant="outline">Close proposal</Button>
          <AlertDialog
            danger
            title="Leave without saving?"
            description="Your changes to the Harbor Studio proposal will be lost."
            confirmLabel="Discard changes"
            cancelLabel="Keep editing"
            onConfirm={() => {}}
          />
        </DialogTrigger>
      ),
      code: `<DialogTrigger>
  <Button variant="outline">Close proposal</Button>
  <AlertDialog
    danger
    title="Leave without saving?"
    description="Your changes to the Harbor Studio proposal will be lost."
    confirmLabel="Discard changes"
    cancelLabel="Keep editing"
  />
</DialogTrigger>`,
    },
    {
      name: "App-owned persistence",
      description: "Both actions and Escape are disabled while saving. A handled failure stays open; the app closes only after persistence succeeds.",
      render: () => <PersistenceExample />,
      code: '<AlertDialog isOpen={open} onOpenChange={setOpen} isPending={pending} closeOnConfirm={false}\n  title="Delete file?" description="The file will be removed." onConfirm={async () => {\n    setPending(true);\n    try { await deleteFile(); setOpen(false); } catch (error) { showError(error); }\n    finally { setPending(false); }\n  }} />',
    },
  ],
);

function PersistenceExample() {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(false);
  return <><Button variant="outline" onPress={() => { setError(false); setOpen(true); }}>Try a failed save</Button><AlertDialog isOpen={open} onOpenChange={setOpen} isPending={pending} closeOnConfirm={false} title="Save draft?" description="This fixture simulates a handled save failure." confirmLabel="Save" onConfirm={async () => { setPending(true); await wait(600); setError(true); setPending(false); }}>
    {error ? <p role="alert" className="text-xs text-destructive">Could not save the sample. Retry or cancel.</p> : null}
  </AlertDialog></>;
}
