"use client";
import { defineExamples } from "../../lib/examples";
import { Button } from "../button/button";
import { Card, CardContent, CardHeader, CardTitle } from "../card/card";
import { TextField } from "../input/text-field";
import { AuthLayout } from "./auth-layout";

export const { meta, examples } = defineExamples(
  {
    component: "AuthLayout",
    samples: {
      AuthLayout: `<AuthLayout title="Sign in" description="Use your work email." layout="centered">
  <TextField label="Email" type="email" />
  <Button type="submit">Continue</Button>
</AuthLayout>`,
    },
    keyboard: ["The layout adds no focus stop; Tab moves through the supplied form controls and links."],
    category: "layout",
    status: "beta",
    description:
      "Responsive sign-in and setup frame with readable form widths and consistent spacing between panels.",
    whenToUse: [
      "Sign-in, account recovery and workspace setup outside the application shell.",
      "Flows with a conditional workspace chooser, error and form panel.",
    ],
    whenNotToUse: [
      "Authenticated pages inside a sidebar shell — use Page.",
      "Dialogs or cards — they already have a containing surface.",
    ],
    tokens: [
      "background-canvas",
      "foreground",
      "foreground-secondary",
      "foreground-tertiary",
      "primary-text",
    ],
    related: ["Card", "TextField", "Button", "Page"],
    preview: () => (
      <div className="flex flex-col gap-3 text-body">
        <span className="text-xs text-primary-text">Get started</span>
        <strong>Choose your workspace</strong>
        <div className="rounded-control border border-border p-3">
          Workspace choices
        </div>
        <div className="rounded-control border border-border p-3">
          Create workspace
        </div>
      </div>
    ),
  },
  [
    {
      name: "Sign in",
      description: "Shows sign in with AuthLayout. Use it for sign-in, account recovery and workspace setup outside the application shell.",
      render: () => (
        <AuthLayout
          headingLevel={4}
          title="Welcome back"
          eyebrow="Sign in"
          description="Continue to your workspace."
          header={<strong>Example app</strong>}
          footer="Your account stays private."
        >
          <Card>
            <CardHeader>
              <CardTitle>Sign in</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <TextField label="Email" type="email" />
              <Button>Continue</Button>
            </CardContent>
          </Card>
        </AuthLayout>
      ),
      code: '<AuthLayout title="Welcome back" eyebrow="Sign in" description="Continue to your workspace." header={<Brand />} footer={<PrivacyLinks />}>\n  <SignInCard />\n</AuthLayout>',
    },
    {
      name: "Centered",
      description: "`layout=\"centered\"` keeps the title and the form in one column in the middle at every width, for a short form with nothing beside it.",
      render: () => (
        <AuthLayout layout="centered" headingLevel={4} title="Check your email" description="Enter the address you signed up with." header={<strong>Example app</strong>}>
          <Card>
            <CardContent className="flex flex-col gap-4">
              <TextField label="Email" type="email" isRequired hideRequiredMark />
              <Button>Send link</Button>
            </CardContent>
          </Card>
        </AuthLayout>
      ),
      code: '<AuthLayout layout="centered" title="Check your email" description="Enter the address you signed up with." header={<Brand />}>\n  <EmailForm />\n</AuthLayout>',
    },
    {
      name: "Multiple setup panels",
      description:
        "The content column owns the gap even when chooser and error panels appear conditionally. Product authentication and workspace data stay in the app.",
      render: () => (
        <AuthLayout
          headingLevel={4}
          title="Choose your workspace"
          description="Open an existing workspace or create a new one."
          header={<strong>Example app</strong>}
        >
          <Card>
            <CardHeader>
              <CardTitle>Existing workspaces</CardTitle>
            </CardHeader>
            <CardContent>
              <Button variant="outline">Open Example workspace</Button>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Create a workspace</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <TextField label="Workspace name" />
              <Button>Create workspace</Button>
            </CardContent>
          </Card>
        </AuthLayout>
      ),
      code: '<AuthLayout title="Choose your workspace" description="Open an existing workspace or create a new one.">\n  <WorkspaceChooser />\n  {error ? <Callout tone="danger">{error}</Callout> : null}\n  <CreateWorkspaceCard />\n</AuthLayout>',
    },
  ],
);
