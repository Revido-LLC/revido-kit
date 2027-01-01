import { Linter, RuleTester } from "eslint";
import { describe, expect, it } from "vitest";
import noKitRestyle from "../eslint/no-kit-restyle.js";

RuleTester.describe = describe;
RuleTester.it = it;
RuleTester.itOnly = it.only;

const tester = new RuleTester({
  languageOptions: {
    ecmaVersion: "latest",
    sourceType: "module",
    parserOptions: { ecmaFeatures: { jsx: true } },
  },
});

const KIT = 'import { Button, Input, Label, Card, Skeleton } from "@revido/kit";\n';

tester.run("no-kit-restyle", noKitRestyle as never, {
  valid: [
    { code: `${KIT}<Button className="mt-2 w-full" />` },
    { code: `import { Button } from "./my-button";\n<Button className="bg-red-500 p-4" />` },
    { code: `function Card(){}\n<Card className="p-4" />` },
    { code: `${KIT}function f(){ const Card = () => null; return <Card className="p-4" />; }` },
    { code: `${KIT}function f({ Card }){ return <Card className="p-4" />; }` },
    { code: `${KIT}<Card className={\`p-\${n}\`} />` },
    { code: `${KIT}<Card className={\`\${a}p-4\`} />` },
    { code: `${KIT}<Card className={\`text-\${n}\`} />` },
    { code: `${KIT}<Button className={cls} />` },
    { code: `${KIT}<Button {...props} />` },
    { code: `${KIT}<Button className />` },
    { code: `${KIT}<Button className={undefined} />` },
    { code: `${KIT}<Button className={cn(a, b.c, fn(1))} />` },
    { code: `${KIT}<Button className={\`\${x}\`} />` },
    { code: `${KIT}<Skeleton className="h-4 w-32" />` },
    { code: `${KIT}<Card className="p-4" />`, options: [{ only: ["Label"] }] },
    { code: `${KIT}<Card className="p-4" />`, options: [{ except: ["Card"] }] },
    { code: `import { Card } from "@revido/kit/next";\n<Card className="mt-2" />` },
    { code: `import Card from "@revido/kit";\n<Card className="p-4" />` },
    { code: `import * as K from "@revido/kit";\n<K.Card className="p-4" />` },
    { code: `import { Card } from "@revido/kit";\n<div className="p-4" />` },
    { code: `import { Card } from "../card/card";\n<Card className="p-4" />` },
    { code: `import { DialogTitle, Card } from "@revido/kit";\n<DialogTitle className="items-center" />;<Card className="items-center" />` },
    { code: `import { DialogHeader } from "@revido/kit";\n<DialogHeader className="flex-row items-center justify-between" />` },
  ],
  invalid: [
    {
      // The heading of every dialog and sheet starts at the same edge.
      code: `import { DialogTitle, SheetHeader } from "@revido/kit";\n<DialogTitle className="text-center" />;<SheetHeader className="items-center" />`,
      errors: [{ messageId: "restyle" }, { messageId: "restyle" }],
    },
    {
      code: `${KIT}<Label className="text-muted-foreground text-body" />`,
      output: `${KIT}<Label size="md" tone="muted" />`,
      errors: [{ messageId: "restyle" }],
    },
    {
      code: `import { Button as KitButton } from "@revido/kit";\n<KitButton className="text-muted-foreground hover:text-foreground" />`,
      errors: [{ messageId: "restyle" }],
    },
    {
      code: `${KIT}<Card className={cn("mt-2", on && "p-4", { "bg-card": x })} />`,
      errors: [{ messageId: "restyle" }],
    },
    {
      code: `${KIT}<Card className={\`p-4 \${x}\`} />`,
      errors: [{ messageId: "restyle" }],
    },
    {
      code: `import { Card as Foo } from "@revido/kit";\n<Foo className="p-4" />`,
      errors: [{ messageId: "restyle" }],
    },
    {
      code: `${KIT}function f(){ return <Card className="p-4" />; }`,
      errors: [{ messageId: "restyle" }],
    },
    {
      code: `${KIT}<Card className={x ? "p-4" : "mt-2"} />`,
      errors: [{ messageId: "restyle" }],
    },
    {
      code: `${KIT}<Card {...props} className="p-4" />`,
      errors: [{ messageId: "restyle" }],
    },
    {
      code: `import { Card } from "@/components/ui/card";\n<Card className="p-4" />`,
      options: [{ importSources: ["@/components/ui/card"] }],
      errors: [{ messageId: "restyle" }],
    },
    {
      code: `import { Card } from "../card/card";\n<Card className="p-4" />`,
      options: [{ importSources: ["../*"] }],
      errors: [{ messageId: "restyle" }],
    },
    {
      code: `import { Card } from "@revido/kit/next";\n<Card className="p-4" />`,
      errors: [{ messageId: "restyle" }],
    },
    {
      code: `${KIT}<Card className="p-4" />`,
      options: [{ only: ["Card"], except: [] }],
      errors: [{ messageId: "restyle" }],
    },
    {
      code: `${KIT}<><Card className="p-4" /><Label className="text-body" /></>`,
      output: `${KIT}<><Card className="p-4" /><Label size="md" /></>`,
      errors: [{ messageId: "restyle" }, { messageId: "restyle" }],
    },
  ],
});

function messages(code: string, id = "revido-kit/no-kit-restyle") {
  const [plugin, name] = id.split("/") as [string, string];
  return new Linter()
    .verify(code, {
      plugins: { [plugin]: { rules: { [name]: noKitRestyle as never } } },
      rules: { [id]: "error" },
      languageOptions: {
        ecmaVersion: "latest",
        sourceType: "module",
        parserOptions: { ecmaFeatures: { jsx: true } },
      },
    })
    .map((m) => m.message);
}

describe("no-kit-restyle messages", () => {
  it("names groups, classes, hints and the rule id", () => {
    const [msg] = messages(`${KIT}<Label className="text-muted-foreground text-body" />`);
    expect(msg).toContain("`Label` owns color, type: `text-muted-foreground`, `text-body`.");
    expect(msg).toContain('Use `tone="muted"`; `size="md"`.');
    expect(msg).toContain("// eslint-disable-next-line revido-kit/no-kit-restyle -- reason");
  });
  it("uses the imported name and its hints for an alias", () => {
    const [msg] = messages(
      `import { Button as KitButton } from "@revido/kit";\n<KitButton className="text-muted-foreground hover:text-foreground" />`,
    );
    expect(msg).toContain("`Button` owns");
    expect(msg).toContain('variant="quiet"');
  });
  it("reports an aliased Card with the Card hint", () => {
    const [msg] = messages(`import { Card as Foo } from "@revido/kit";\n<Foo className="p-4" />`);
    expect(msg).toContain('`Card` owns spacing: `p-4`. Use `padding="md"`.');
  });
  it("collects cn() args, object keys and template text", () => {
    const [a] = messages(`${KIT}<Card className={cn("mt-2", on && "p-4", { "bg-card": x })} />`);
    expect(a).toContain("`p-4`, `bg-card`.");
    const [b] = messages(`${KIT}<Card className={\`p-4 \${x}\`} />`);
    expect(b).toContain("owns spacing: `p-4`.");
  });
  it("renders prop hints as one sentence and notes as their own sentences", () => {
    const [h8] = messages(`${KIT}<Input className="h-8" />`);
    expect(h8).toContain("`Input` owns size: `h-8`. `h-8` is already the default height; remove it. Placement classes");
    const [h9] = messages(`${KIT}<Input className="h-9" />`);
    expect(h9).toContain("`Input` owns size: `h-9`. `Input` has no 36px size; remove `h-9` for the default 32px. Placement classes");
    const [button] = messages(`${KIT}<Button className="rounded-full h-7" />`);
    expect(button).toContain(
      '`Button` owns shape, size: `rounded-full`, `h-7`. Use `shape="pill"`; `size="sm"` (or `"icon-sm"`). Placement classes',
    );
    const [label] = messages(`${KIT}<Label className="text-muted-foreground text-body" />`);
    expect(label).toContain('`Label` owns color, type: `text-muted-foreground`, `text-body`. Use `tone="muted"`; `size="md"`. Placement classes');
    for (const msg of [h8, h9, button, label]) expect(msg).not.toMatch(/Use `?(?:h-|no |rounded-)/);
  });
  it("names the strict copy by its own id", () => {
    const [msg] = messages(`${KIT}<Card className="p-4" />`, "revido-kit/no-kit-restyle-strict");
    expect(msg).toContain("eslint-disable-next-line revido-kit/no-kit-restyle-strict -- reason");
  });
});

describe("no-kit-restyle repairs", () => {
  const run = (code: string, settings = {}) => new Linter().verifyAndFix(code, { plugins: { kit: { rules: { restyle: noKitRestyle as never } } }, rules: { "kit/restyle": "error" }, settings, languageOptions: { ecmaVersion: "latest", sourceType: "module", parserOptions: { ecmaFeatures: { jsx: true } } } }).output;
  const from = 'import { Button, Card, CardContent, Icon } from "@revido/kit";\n';

  it.each([
    ['<Button className="rounded-full order-1">Save</Button>', '<Button shape="pill" className="order-1">Save</Button>'],
    ['<Icon className="text-success hover:text-warning" />', '<Icon tone="success" className="hover:text-warning" />'],
    ["<Button className='rounded-full [&>svg]:order-1'>Save</Button>", '<Button shape="pill" className="[&>svg]:order-1">Save</Button>'],
  ])("writes %s as a prop", (code, output) => expect(run(from + code)).toBe(from + output));

  it.each([
    '<Button className="rounded-full" shape="control">Save</Button>', '<Button variant="link" className="rounded-full">Save</Button>', '<Button className="md:rounded-full">Save</Button>',
    // The prop of a Card also spaces and reshapes what is inside.
    '<Card className="p-4"><p>One</p></Card>',
    // Quotes, entities and comments would not survive.
    `<Button className='rounded-full [&[data-state="open"]]:w-full'>Save</Button>`, '<Button className="rounded-full data-[x=&quot;y&quot;]:w-full">Save</Button>', '<Button className={/* keep */ "rounded-full"}>Save</Button>', '<Icon className="size-5" />', '<Icon className="text-success text-warning" />',
  ])("leaves %s to a person", (code) => expect(run(from + code)).toBe(from + code));

  it("gives the size of an icon as a prop during an upgrade, with its line weight", () => {
    expect(run(`${from}<Icon className="size-5" />`, { "revido-kit/upgrade": true })).toBe(`${from}<Icon size="lg" />`);
  });
});
