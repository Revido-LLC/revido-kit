import { Linter, RuleTester } from "eslint";
import { describe, expect, it } from "vitest";
import noOwnPart from "../eslint/no-own-part.js";

RuleTester.describe = describe;
RuleTester.it = it;
RuleTester.itOnly = it.only;

const languageOptions = { ecmaVersion: "latest", sourceType: "module", parserOptions: { ecmaFeatures: { jsx: true } } } as const;
const kit = 'import { Avatar, Badge, InlineStatus, Icon, Button } from "@revido/kit";\nimport { Inbox } from "lucide-react";\nimport { format, parseISO, formatDistanceToNow as ago } from "date-fns";\nimport * as dates from "date-fns";\nimport relative from "date-fns/formatRelative";\nimport { formatInTimeZone } from "date-fns-tz";\nimport dayjs from "dayjs";\n';

new RuleTester({ languageOptions }).run("no-own-part", noOwnPart as never, {
  valid: [
    "<h2>Team</h2>",
    '<h2 className="m-0 truncate text-foreground">Team</h2>',
    '<p className="text-lg font-semibold">Total</p>',
    "const day = new Date().toLocaleDateString();",
    'export const day = (date) => format(date, "yyyy-MM-dd");',
    "<p>{total.toLocaleString()}</p>",
    "<p>{parseISO(text).getTime()}</p>",
    "<p>{new Intl.NumberFormat().format(3)}</p>",
    '<Badge tone="success">Paid</Badge>',
    '<Badge tone={isPaid ? "success" : "neutral"}>Paid</Badge>',
    '<Badge tone={count > 3 ? "danger" : "neutral"}>{count}</Badge>',
    "<Badge tone={tone}>{label}</Badge>",
    "<Badge tone={status.tone}>{status.label}</Badge>",
    "const confirm = useConfirm(); confirm({ title });",
    "dialogs.confirm();",
    "<span><Avatar name={person.name} /><span>{person.role}</span></span>",
    "<span><Avatar name={person.name} /></span>",
    "<span><Avatar name={person.name} /><span>{person.name} <b>you</b></span></span>",
    "<Inbox />",
    '<Inbox className="text-foreground-tertiary" aria-hidden />',
    '<Icon as={Inbox} size="sm" />',
    '<Button size="sm"><Inbox /></Button>',
    '<input type="date" defaultValue={format(date, "yyyy-MM-dd")} />',
    '<input type="datetime-local" defaultValue={format(date, "yyyy-MM-dd\'T\'HH:mm")} />',
    '<a href={"?day=" + date.toLocaleDateString("en-CA", { timeZone: zone })}>Day</a>',
    '<p>{new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }).format(date)}</p>',
    '<p>{date.toLocaleDateString(locale, { weekday: "short" })}</p>',
    "<p>{Intl.DateTimeFormat().resolvedOptions().timeZone}</p>",
    '<input type="date" value={dayjs(date).format("YYYY-MM-DD")} />',
    "<p>{dayjs(date).format()}</p>",
    "<Badge tone={KIND_TONES[row.kind]}>{row.kind}</Badge>",
    "<Badge tone={TONES[i % TONES.length]}>{name}</Badge>",
    '<Badge tone={item.type === "lead" ? "category-1" : "category-2"}>{item.type}</Badge>',
    "<Badge tone={toneOf(tag)}>{tag}</Badge>",
  ].map((code) => ({ code: kit + code })).concat([
    { code: '<Badge tone={TONES[status]} />' },
    { code: `${kit}<h2 className="text-lg">Team</h2>`, options: [{ except: ["heading"] }] } as never,
  ]),
  invalid: [
    { code: '<h2 className="text-lg text-foreground">Team</h2>', messageId: "heading" },
    { code: '<h3 className={cn("m-0", isOpen && "md:font-semibold!")}>Team</h3>', messageId: "heading" },
    { code: "<p>{date.toLocaleDateString()}</p>", messageId: "date" },
    { code: "<p>{new Date(at).toLocaleString()}</p>", messageId: "date" },
    { code: '<p>{format(date, "d MMM")}</p>', messageId: "date" },
    { code: "<p>{ago(date)}</p>", messageId: "date" },
    { code: 'const day = new Intl.DateTimeFormat("en"); const View = () => <p>{day.format(date)}</p>;', messageId: "date" },
    { code: '<p>{dates.format(date, "PP")}</p>', messageId: "date" },
    { code: "<p>{relative(date, now)}</p>", messageId: "date" },
    { code: '<p>{formatInTimeZone(date, zone, "d MMM yyyy")}</p>', messageId: "date" },
    { code: '<p>{format(date, "yyyy MMM d")}</p>', messageId: "date" },
    { code: '<p>{dayjs(date).add(1, "day").format("D MMM")}</p>', messageId: "date" },
    { code: "<p>{dayjs(date).fromNow()}</p>", messageId: "date" },
    { code: "<p>{Intl.DateTimeFormat(locale).format(date)}</p>", messageId: "date" },
    { code: '<p>{date.toLocaleDateString("en-CA", { dateStyle: "long" })}</p>', messageId: "date" },
    { code: "<Badge tone={toneOf(task.status)}>{task.status}</Badge>", messageId: "status" },
    { code: "<Badge tone={TONES[status]}>{status}</Badge>", messageId: "status" },
    { code: '<Badge tone={TONES[status] ?? "neutral"}>{status}</Badge>', messageId: "status" },
    { code: '<InlineStatus tone={status === "paid" ? "success" : "neutral"}>{status}</InlineStatus>', messageId: "status" },
    { code: 'if (confirm("Sure?")) remove();', messageId: "confirm" },
    { code: 'window.alert("Saved");', messageId: "confirm" },
    { code: "<div><Avatar name={person.name} src={person.src} /><span className=\"truncate\">{person.name}</span></div>", messageId: "person" },
    { code: "<div>\n  <Avatar name={task.owner?.name} />\n  {task.owner.name}\n</div>", messageId: "person" },
    { code: '<div><Avatar name="Ada" /><p><b>Ada</b></p></div>', messageId: "person" },
    { code: '<Inbox className="size-4" />', messageId: "iconSize", icon: '<Icon as={Inbox} size="md" tone="inherit" className="block" />' },
    { code: '<Inbox className={cn("md:h-5", muted)} />', messageId: "iconSize" },
    { code: "<Inbox size={20} />", messageId: "iconSize", icon: '<Icon as={Inbox} size="lg" tone="inherit" className="block" />' },
  ].map(({ code, messageId, icon }) => ({ code: kit + code, errors: [{ messageId, ...(icon ? { suggestions: [{ messageId: "useIcon", output: kit + icon }] } : {}) }] })),
});

describe("no-own-part", () => {
  it("names the size of Icon that is closest to the one written", () => {
    const sizes = ['className="size-3.5"', 'className="size-4 text-primary"', "size={20}", 'size="24"', 'className="h-(--size-step-4)"'].map((written) => {
      const [found] = new Linter().verify(`${kit}<Inbox ${written} />`, { plugins: { kit: { rules: { own: noOwnPart as never } } }, rules: { "kit/own": "error" }, languageOptions });
      return /as=\{Inbox\} size="(\w+)"/.exec(found!.message)?.[1];
    });
    expect(sizes).toEqual(["sm", "md", "lg", "xl", "md"]);
  });

  const upgraded = (code: string) => new Linter().verifyAndFix(code, { plugins: { kit: { rules: { own: noOwnPart as never } } }, rules: { "kit/own": "error" }, settings: { "revido-kit/upgrade": true }, languageOptions }).output;

  it.each([
    ['<Inbox className="size-4 shrink-0 text-muted-foreground order-1" aria-hidden />', '<Icon as={Inbox} size="md" tone="tertiary" className="block order-1" />'],
    ['<Inbox key="a" className="h-5 w-5 animate-pulse" data-x="1" />', '<Icon as={Inbox} size="lg" tone="inherit" key="a" data-x="1" className="block animate-pulse" />'],
    ['<Inbox size="12" className="text-success" />', '<Icon as={Inbox} size="xs" tone="success" className="block" />'],
    ['<p className="flex gap-2"><Inbox className="size-4" /> New</p>', '<p className="flex gap-2"><Icon as={Inbox} size="md" tone="inherit" /> New</p>'],
    ['<Inbox className="hidden size-4 md:block" />', '<Icon as={Inbox} size="md" tone="inherit" className="hidden md:block" />'],
    ['<Button size="icon"><Inbox size={16} /></Button>', '<Button size="icon"><Icon as={Inbox} size="md" tone="inherit" /></Button>'],
    ['<Button size="sm"><Inbox className="size-4" /></Button>', '<Button size="sm"><Icon as={Inbox} size="md" tone="inherit" /></Button>'],
    ['x = { icon: <Inbox className="size-4" /> }', 'x = { icon: <Icon as={Inbox} size="md" tone="inherit" className="block" /> }'],
    // The Button gives it 16px whatever the prop says.
    ["<Button>{on && <Inbox size={14} aria-hidden />} Save</Button>", "<Button>{on && <Inbox aria-hidden />} Save</Button>"],
    ['x = { kind: "icon", icon: <Inbox size={16} /> }', 'x = { kind: "icon", icon: <Icon as={Inbox} size="md" tone="inherit" /> }'],
    ["<ul>{rows.map((row) => <li><Inbox size={16} /></li>)}</ul>", '<ul>{rows.map((row) => <li><Icon as={Inbox} size="md" tone="inherit" className="block" /></li>)}</ul>'],
  ])("turns %s into Icon during an upgrade", (code, icon) => expect(upgraded(kit + code)).toBe(kit + icon));

  it.each([
    '<Inbox className="size-[18px]" />', '<Inbox className="size-7" />', '<Inbox className="size-4 md:size-5" />', '<Inbox className="w-4" />', '<Inbox className="size-4 text-orange-500" />',
    '<Inbox className="size-4 opacity-50" />', '<Inbox className={cn("size-4", muted)} />', '<Inbox className="size-4" strokeWidth={2} />', '<Inbox className="size-4" {...rest} />', '<Inbox className="size-4" /* why */ />',
    '<Inbox className="size-4 fill-warning text-warning" />', '<Inbox className="size-4 text-muted-foreground hover:text-foreground" />', '<Inbox className="size-4 text-success dark:text-warning" />',
    '<Inbox className="size-4 animate-spin" />', "<Inbox size={16} aria-hidden={false} />", '<Button size="sm"><Inbox className="w-4 h-4" /></Button>',
    "<Button size={size}><Inbox size={14} /></Button>", "<Row><Inbox size={14} /></Row>", "<Badge icon={<Inbox size={14} />} />", "x = { icon: <Inbox size={14} /> }",
  ])("leaves %s to a person", (code) => expect(upgraded(kit + code)).toBe(kit + code));

  it("imports Icon once, and not over another Icon", () => {
    const lucide = 'import { Inbox } from "lucide-react";\n';
    const two = '<div className="flex"><Inbox className="size-4" /><Inbox className="size-5" /></div>';
    const icons = '<div className="flex"><Icon as={Inbox} size="md" tone="inherit" /><Icon as={Inbox} size="lg" tone="inherit" /></div>';
    expect(upgraded(`import { Button } from "@revido/kit";\n${lucide}${two}`)).toBe(`import { Button, Icon } from "@revido/kit";\n${lucide}${icons}`);
    expect(upgraded(lucide + two)).toBe(`${lucide}import { Icon } from "@revido/kit";\n${icons}`);
    expect(upgraded("import { Inbox } from 'lucide-react'\r\nexport const A = () => <Inbox className=\"block size-4\" />")).toBe("import { Inbox } from 'lucide-react'\r\nimport { Icon } from '@revido/kit'\r\nexport const A = () => <Icon as={Inbox} size=\"md\" tone=\"inherit\" className=\"block\" />");
    const taken = `${lucide}import { Icon } from "./icon";\n${two}`;
    expect(upgraded(taken)).toBe(taken);
    const renamed = `import { Icon as KitIcon } from "@revido/kit";\n${lucide}<Inbox className="size-4" />`;
    expect(upgraded(renamed)).toContain('<KitIcon as={Inbox} size="md" tone="inherit" className="block" />');
  });
});
