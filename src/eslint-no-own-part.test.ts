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
    { code: '<Inbox className="size-4" />', messageId: "iconSize" },
    { code: '<Inbox className={cn("md:h-5", muted)} />', messageId: "iconSize" },
    { code: "<Inbox size={20} />", messageId: "iconSize" },
  ].map(({ code, messageId }) => ({ code: kit + code, errors: [{ messageId }] })),
});

describe("no-own-part", () => {
  it("names the size of Icon that is closest to the one written", () => {
    const sizes = ['className="size-3.5"', 'className="size-4 text-primary"', "size={20}", 'size="24"', 'className="h-(--size-step-4)"'].map((written) => {
      const [found] = new Linter().verify(`${kit}<Inbox ${written} />`, { plugins: { kit: { rules: { own: noOwnPart as never } } }, rules: { "kit/own": "error" }, languageOptions });
      return /as=\{Inbox\} size="(\w+)"/.exec(found!.message)?.[1];
    });
    expect(sizes).toEqual(["sm", "md", "lg", "xl", "md"]);
  });
});
