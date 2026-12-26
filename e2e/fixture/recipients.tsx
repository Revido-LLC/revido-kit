import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import "./style.css";
import { Button, ComposerSurface, DraftStatus, KitProvider, RecipientField, RecipientFields, type Recipient, type RecipientFieldsValue } from "../../src";

const params = new URLSearchParams(location.search);
const PEOPLE: Recipient[] = [
  { name: "Mark Visser", email: "mark@example.com" },
  { name: "Lisa Bos", email: "lisa@example.com" },
  { name: "Amir Haddad", email: "amir@example.org" },
  { name: "Sofia Romano", email: "sofia@example.net" },
];
const many = (count: number): Recipient[] => Array.from({ length: count }, (_, index) => index % 5 === 4
  ? { email: `a.rather.long.mailbox.name.for.person.${index + 1}@department.subdomain.example.com` }
  : { ...PEOPLE[index % 4]!, name: `${PEOPLE[index % 4]!.name} ${index + 1}`, email: `person${index + 1}@example.com` });

/** `?count=8&variant=plain&wrong&cc=2&bcc=1&fold&rtl&dark&max=3&one&search&composer`: every state the tests and pictures need. */
function Recipients() {
  const to = many(Number(params.get("count") ?? 0));
  if (params.has("wrong")) to.push({ email: "mark@example" });
  if (params.has("long")) to.push({ email: `${"very-long-mailbox-name-".repeat(2)}for-one@${"an-even-longer-subdomain-".repeat(2)}of.example.com` });
  const [value, setValue] = useState<RecipientFieldsValue>({
    to,
    cc: many(40 + Number(params.get("cc") ?? 0)).slice(40),
    bcc: many(80 + Number(params.get("bcc") ?? 0)).slice(80),
  });
  const [sent, setSent] = useState("");
  const shared = {
    variant: params.get("variant") === "plain" ? "plain" as const : "field" as const,
    maxRecipients: params.has("max") ? Number(params.get("max")) : undefined,
    isReadOnly: params.has("readonly"),
    isDisabled: params.has("disabled"),
    ...(params.has("search")
      ? { onSearch: async (text: string) => { await new Promise((done) => setTimeout(done, 150)); return PEOPLE.filter(({ name, email }) => `${name} ${email}`.toLowerCase().includes(text.toLowerCase())); } }
      : { suggestions: PEOPLE }),
  };
  const fields = params.has("one")
    ? <RecipientField {...shared} label="Send to" name="people" value={value.to} onChange={(next) => setValue({ ...value, to: next })} />
    : <RecipientFields {...shared} name="message" isCollapsible={params.has("fold")} value={value} onChange={setValue} />;
  return (
    <form
      className="flex min-h-screen flex-col items-start gap-4 bg-background p-4 text-foreground"
      onSubmit={(event) => { event.preventDefault(); setSent(JSON.stringify([...new FormData(event.currentTarget)])); }}
      onKeyDown={(event) => { if (event.key === "Enter" && event.ctrlKey) setSent(JSON.stringify(value)); }}
    >
      <Button type="button" variant="secondary">Before</Button>
      <div className="w-full max-w-(--size-step-160)">
        {params.has("composer") ? <ComposerSurface className="w-full" elevation="raised" header={params.has("note") ? <p className="m-0">{"The customer asked for a call first. ".repeat(40)}</p> : params.has("status") ? <><DraftStatus status="ready" />{fields}</> : fields}>{params.has("tall") ? "Thank you for the visit.\n\n".repeat(20) : "Thank you for the visit."}</ComposerSurface> : fields}
      </div>
      <Button type="submit">Send</Button>
      <output data-testid="sent">{sent}</output>
      <output data-testid="value" className="sr-only" aria-live="off">{JSON.stringify(value)}</output>
    </form>
  );
}

document.documentElement.classList.toggle("dark", params.has("dark"));
if (params.has("rtl")) document.documentElement.dir = "rtl";
createRoot(document.getElementById("root")!).render(<StrictMode><KitProvider locale={params.has("rtl") ? "ar-EG" : "en-US"}><Recipients /></KitProvider></StrictMode>);
