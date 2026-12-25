# Email

Transactional emails use one layout, `renderEmail` from `@revido/kit/email`. It is plain string building with no React, so any server can call it. Do not write email HTML, colors or a header of your own in an app.

To send an email, use `renderEmail`; to show an email someone received or sent, use `EmailMessage` and `EmailThread` from `@revido/kit`.

```ts
import { emailActions, emailDetails, emailHtml, emailParagraphs, renderEmail, renderEmailText, type EmailProps } from "@revido/kit/email";

const email: EmailProps = {
  subject: `[${project.name}] ${feedback.title}`,
  preheader: feedback.message,
  label: "New feedback",
  context: project.name,
  reference: feedback.displayId, // internal readers only
  title: feedback.title,
  byline: `Request from ${feedback.reporter}`,
  badge: { label: "High priority", tone: "warning" },
  body: [
    emailParagraphs(feedback.message),
    emailActions({ label: "Open in Triage", href: feedback.url }),
    emailDetails([{ label: "Browser", value: feedback.browser }]),
  ],
  footer: "You get this because you triage feedback for this project.",
};
await send({ subject: email.subject, html: renderEmail(email), text: renderEmailText(email) });
```

| Need | Use |
|---|---|
| A sentence, or text with a bold part | `emailText("…")`, ``emailText(emailHtml`Hi <strong>${name}</strong>`)`` |
| A message a person wrote | `emailParagraphs(text, { maxLength })` |
| The main action, and a quieter one | `emailActions(primary, secondary)` |
| Facts with labels | `emailDetails` |
| A titled group | `emailSection(title, ...blocks)` |
| A reason, warning or deadline | `emailNotice({ title, body, tone })` |
| Points, decisions, steps | `emailList(items, { marker })` |
| Updates or tasks, each with its own link | `emailItems` |
| Headline numbers | `emailStats` |
| A screenshot | `emailImage`; use a `cid:` attachment for private pictures, because signed addresses expire |

- Strings are escaped. Only `emailHtml` makes markup, and it escapes what is put into it.
- Links must be absolute http(s) addresses. An action or image with any other address is left out.
- `context` is the project or client. Always give it when the email is about one.
- `reference` is the record's ID, for people and agents to look up. Never pass it in an email to a client.
- `footer` says why the reader gets the email and how to change that.
