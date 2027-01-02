/**
 * A small app with two mistakes, and all that `revido check` says about it after the line with its version.
 * check-sample.test.ts runs the command and compares.
 */
export const CHECKED_APP: Readonly<Record<string, string>> = {
  'package.json': '{"name": "sample", "type": "module"}',
  'src/app/globals.css': '@import "tailwindcss";\n@import "@revido/kit/css";\n',
  'src/app/layout.tsx': `import type { ReactNode } from "react";
import { NextKitProvider } from "@revido/kit/next";

export default function Layout({ children }: { children: ReactNode }) {
  return <NextKitProvider>{children}</NextKitProvider>;
}
`,
  'eslint.config.mjs': `import parser from "@typescript-eslint/parser";
import { kitEslint } from "@revido/kit/eslint";

export default [
  { files: ["**/*.tsx"], languageOptions: { parser } },
  ...kitEslint({ tailwindEntry: "src/app/globals.css" }),
];
`,
  'src/app/page.tsx': `import { Badge, Button, Card, Input, Label, Link } from "@revido/kit";

export default function Page() {
  return (
    <Card>
      <Badge tone="warning">Due today</Badge>
      <p className="text-zinc-500">Two invoices are open.</p>
      <Label htmlFor="note">Note</Label>
      <Input id="note" />
      <Link href="/invoices">See all invoices</Link>
      <Button className="rounded-none">Send a reminder</Button>
    </Card>
  );
}
`,
};

export const CHECK_RESULT = `Score 75 of 100: 8 elements in 2 files, 2 findings.

                      Found
Restyled components       1
Colors                    1

Restyled components. Use the prop the message names; className is for placement only.
  src/app/page.tsx:11:15  restyle  \`Button\` owns shape: \`rounded-none\`. Placement classes (width, position, order) are fine; space with the parent's \`gap-*\`. If no prop fits, keep it with \`// eslint-disable-next-line revido-kit/no-kit-restyle -- reason\`.

Colors. Use token classes, so the theme and dark mode apply.
  src/app/page.tsx:7:21  palette-color  Raw Tailwind palette color 'text-…'. Use a semantic token class instead (bg-background, bg-card, text-foreground, text-muted-foreground, border-border, bg-primary, text-destructive, status-* tokens). See the Revido Kit docs (README › Theming, tokens.json).

Failed. Fix them, or run "revido check --save" to accept today's findings and stop new ones.`;
