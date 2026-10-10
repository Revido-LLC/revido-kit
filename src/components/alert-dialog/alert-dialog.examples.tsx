import { defineExamples } from "../../lib/examples";
import { Button } from "../button/button";
import { DialogTrigger } from "../dialog/dialog";
import { AlertDialog } from "./alert-dialog";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const { meta, examples } = defineExamples(
  {
    component: "AlertDialog",
    category: "overlays",
    status: "beta",
    description: "Confirmation dialog (role alertdialog) with a required title and description; `destructive` for irreversible actions.",
    whenToUse: [
      "Before an irreversible or costly action: delete, send to client, revoke access.",
      "When the user must explicitly choose before continuing.",
    ],
    whenNotToUse: [
      "Undoable actions — do it, then offer Undo in a toast.",
      "Forms or multi-step tasks — use Dialog.",
    ],
    keyboard: ["Escape — cancel", "Tab — move between Cancel and Confirm (Cancel is focused first)"],
    tokens: ["popover", "overlay", "destructive-subtle", "z-confirmation"],
    related: ["Dialog", "Button", "Toaster"],
    controls: {
      destructive: { type: "boolean", default: true },
      title: { type: "text", default: "Delete this project?" },
    },
    playground: ({ destructive, title }) => (
      <DialogTrigger>
        <Button variant={destructive ? "danger" : "primary"}>{destructive ? "Delete" : "Publish"}</Button>
        <AlertDialog
          title={title}
          description="Its tasks, files and time entries are removed for everyone. This can't be undone."
          destructive={destructive}
        />
      </DialogTrigger>
    ),
  },
  [
    {
      name: "Destructive",
      description: "Danger confirm, Cancel focused, never closes on backdrop click.",
      render: () => (
        <DialogTrigger>
          <Button variant="danger">Delete project</Button>
          <AlertDialog
            destructive
            title="Delete Website redesign?"
            description="Its 48 tasks and all time entries are removed for everyone. This can't be undone."
            confirmLabel="Delete project"
          />
        </DialogTrigger>
      ),
      code: `<DialogTrigger>
  <Button variant="danger">Delete project</Button>
  <AlertDialog
    destructive
    title="Delete Website redesign?"
    description="Its 48 tasks are removed for everyone. This can't be undone."
    confirmLabel="Delete project"
    onConfirm={deleteProject}
  />
</DialogTrigger>`,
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
  ],
);
