"use client";

import { useState } from "react";
import { defineExamples } from "../../lib/examples";
import { ExampleMatrix } from "../../lib/example-matrix";
import { OneTimeCodeField } from "./one-time-code-field";

const SIZES = ["sm", "md", "lg"] as const;
const GROUPS = ["none", "3", "2"] as const;

/** A sign-in step that checks the code as soon as the last box is filled. */
function VerifyStep() {
  const [code, setCode] = useState("");
  const [status, setStatus] = useState<"idle" | "invalid" | "verified">("idle");
  return (
    <div className="flex flex-col gap-2">
      <OneTimeCodeField
        label="Authentication code"
        description="Open your authenticator app and enter the 6-digit code."
        groupSize={3}
        value={code}
        onChange={(next) => {
          setCode(next);
          setStatus("idle");
        }}
        onComplete={(next) => setStatus(next === "123456" ? "verified" : "invalid")}
        isInvalid={status === "invalid"}
        errorMessage="That code didn't work. Check your app and try again."
      />
      {status === "verified" ? <span className="text-xs text-foreground-secondary">Verified</span> : null}
    </div>
  );
}

export const { meta, examples } = defineExamples(
  {
    preview: () => <OneTimeCodeField aria-label="Verification code" groupSize={3} defaultValue="482" />,
    component: "OneTimeCodeField",
    category: "forms",
    status: "beta",
    description:
      "Segmented one-time-code input for 2FA / TOTP and verification codes: one box per digit, auto-advance, paste and autofill fill every box.",
    whenToUse: [
      "Two-factor sign-in with an authenticator app (6-digit TOTP).",
      "Email or SMS verification codes of a fixed length.",
    ],
    whenNotToUse: [
      "Passwords or PINs that must be masked — use a password TextField.",
      "Variable-length references, IDs or vouchers — use TextField.",
    ],
    keyboard: [
      "0–9 — fill the box and move to the next",
      "Backspace — clear the box; on an empty box, go back and clear the previous one",
      "← / → — move between boxes",
      "Home / End — first box / first empty box",
      "⌘V / Ctrl+V — paste a whole code into every box",
    ],
    tokens: ["background-control", "input", "ring", "destructive", "radius-control", "size-control"],
    related: ["TextField", "NumberField"],
    controls: {
      size: { type: "select", options: SIZES, default: "md" },
      length: { type: "number", default: 6, min: 4, max: 8, step: 1 },
      groupSize: { type: "select", options: GROUPS, default: "3" },
      disabled: { type: "boolean", default: false },
      invalid: { type: "boolean", default: false },
    },
    playground: ({ size, length, groupSize, disabled, invalid }) => (
      <OneTimeCodeField
        label="Code"
        size={size as (typeof SIZES)[number]}
        length={length}
        groupSize={groupSize === "none" ? undefined : Number(groupSize)}
        isDisabled={disabled}
        isInvalid={invalid}
        errorMessage={invalid ? "Enter the code from your app." : undefined}
      />
    ),
    playgroundCode: ({ size, length, groupSize, disabled, invalid }) =>
      `<OneTimeCodeField label="Code" size="${size}" length={${length}}${
        groupSize === "none" ? "" : ` groupSize={${groupSize}}`
      }${disabled ? " isDisabled" : ""}${
        invalid ? ' isInvalid errorMessage="Enter the code from your app."' : ""
      }\n  onComplete={verify} />`,
  },
  [
    {
      name: "Sizes",
      description: "The three control heights; boxes stay square and the digit scales with them.",
      render: () => (
        <ExampleMatrix
          label="OneTimeCodeField sizes"
          rows={SIZES}
          columns={["Code"] as const}
          renderCell={(size) => <OneTimeCodeField aria-label={`Code ${size}`} size={size} groupSize={3} defaultValue="1234" />}
        />
      ),
      code: `<OneTimeCodeField aria-label="Code" size="lg" groupSize={3} />`,
    },
    {
      name: "States",
      description: "Disabled while a code is being checked; invalid with an announced error after a wrong code.",
      render: () => (
        <ExampleMatrix
          label="OneTimeCodeField states"
          rows={["Disabled", "Invalid"] as const}
          columns={["Code"] as const}
          renderCell={(state) => state === "Disabled"
            ? <OneTimeCodeField label="Checking code" defaultValue="123456" groupSize={3} isDisabled />
            : <OneTimeCodeField label="Code" defaultValue="000000" groupSize={3} isInvalid errorMessage="That code didn't work." />}
        />
      ),
      code: `<OneTimeCodeField label="Code" isInvalid errorMessage="That code didn't work." />`,
    },
    {
      name: "Two-factor sign-in",
      description: "Auto-submits with `onComplete`; type or paste 123456 to verify, any other code shows the error.",
      render: () => <VerifyStep />,
      code: `<OneTimeCodeField label="Authentication code" groupSize={3} name="code"
  value={code} onChange={setCode} onComplete={verify}
  isInvalid={failed} errorMessage="That code didn't work." autoFocus />`,
    },
    {
      name: "Letters and digits",
      description: "`characters=\"alphanumeric\"` for codes like recovery keys; letters are upper-cased.",
      render: () => <OneTimeCodeField label="Recovery code" length={8} groupSize={4} characters="alphanumeric" />,
      code: `<OneTimeCodeField label="Recovery code" length={8} groupSize={4} characters="alphanumeric" />`,
    },
  ],
);
