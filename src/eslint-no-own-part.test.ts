import { RuleTester } from "eslint";
import { describe, it } from "vitest";
import noOwnPart from "../eslint/no-own-part.js";

RuleTester.describe = describe;
RuleTester.it = it;
RuleTester.itOnly = it.only;

const languageOptions = { ecmaVersion: "latest", sourceType: "module", parserOptions: { ecmaFeatures: { jsx: true } } } as const;
const kit = 'import { Avatar, Badge, InlineStatus, Icon, Button } from "@revido/kit";\nimport { Inbox } from "lucide-react";\nimport { format, parseISO, formatDistanceToNow as ago } from "date-fns";\n';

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
