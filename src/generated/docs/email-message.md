# EmailMessage

> An email someone received or sent, in the reading layout of an inbox, alone or in an EmailThread.

- Status: **beta**
- Category: Data display
- Import: `import { EmailMessage, EmailThread } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/email-message

One received, sent or prepared email in the reading layout people know from their inbox: full width, without a
bubble or a card. Use it for email; use ChatBubble for chat, WhatsApp and SMS. It shows an email. To send one, use
`renderEmail` from `@revido/kit/email`; to write one, use the editor with the `email` profile.
The Kit does not parse or sanitise email HTML: pass clean content as `children`. "HTML from outside" on the docs page
says what clean means: no scripts, styles or forms, and no remote pictures until the reader asks for them.

## When to use

- Show received, sent or prepared email in a record, an inbox or a customer timeline.
- EmailThread for a conversation with one subject, or a list of threads that open in place.

## When not to use

- Chat, WhatsApp and SMS: use ChatBubble in a ChatThread.
- Sending email: use renderEmail from @revido/kit/email. Writing one: use the editor with the email profile.

## Keyboard

- Tab reaches the sender or subject, the recipients, the actions, links and files
- Enter or Space on the sender or subject opens or closes the email or thread
- Enter or Space on the recipients shows the details

## HTML from outside

`text` is safe: it is shown as text, and only http(s) addresses in it become links. HTML of a received email is not. The
Kit shows what you pass, so clean it first. Clean means more than no scripts: styles can restyle or cover your app, forms
can ask for a password, and a remote picture tells the sender that the email was opened.

```ts
// clean-email.ts, with `npm install dompurify`
import DOMPurify from "dompurify";

export function cleanEmail(html: string, { showPictures = false } = {}) {
  const body = DOMPurify.sanitize(html, {
    RETURN_DOM: true,
    USE_PROFILES: { html: true },
    FORBID_TAGS: ["style", "form", "input", "button", "select", "textarea", "audio", "video", "picture", "source"],
    FORBID_ATTR: ["style", "class", "id", "name", "background", "srcset"],
  });
  for (const link of body.querySelectorAll("a")) {
    link.setAttribute("target", "_blank");
    link.setAttribute("rel", "noopener noreferrer");
  }
  for (const picture of body.querySelectorAll("img")) {
    if (!showPictures && !picture.getAttribute("src")?.startsWith("data:")) picture.removeAttribute("src");
  }
  return body.innerHTML;
}
```

```tsx
const [showPictures, setShowPictures] = useState(false);

<EmailMessage sender={email.from.name} email={email.from.email} to={email.to} time={email.time}
  footer={showPictures ? null : <Button variant="quiet" size="sm" onPress={() => setShowPictures(true)}>Show pictures</Button>}>
  <Prose density="compact" dangerouslySetInnerHTML={{ __html: cleanEmail(email.html, { showPictures }) }} />
</EmailMessage>
```

To keep the sender's own layout and styles, show the HTML in an `<iframe sandbox="allow-popups" srcDoc={…}>` instead, with a
`Content-Security-Policy` that blocks remote pictures. Never combine `allow-scripts` with `allow-same-origin`.

## Who really sent it

The sender chooses the name, so always pass `email` too. The address stands beside the name when there is room, and the
line under it opens the full details on every screen. A name with an "@" in it is replaced by the real address.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `sender` (required) | `string` |  | Name of the sender, also for an email from the own team. A name with "@" gives way to `email`, because it could pose as another address. |
| `actions` | `ReactNode` |  | Icon buttons at the end of the open header, such as reply and more. |
| `attachments` | `readonly AttachmentItem[] \| ReactElement<unknown, JSXElementConstructor<any> \| string>` |  | Files for the Kit's cards, or one element that shows them. |
| `avatarShape` | `AvatarShape` |  | `company` is a square with round corners. |
| `avatarSrc` | `string` |  | Picture of the sender; initials without one. |
| `bcc` | `readonly EmailContact[]` | `[]` | Blind copy recipients, for an email from the app. |
| `cc` | `readonly EmailContact[]` | `[]` | Copy recipients; the summary always mentions them. |
| `children` | `ReactNode` |  | Body instead of `text`: sanitised HTML in `<Prose density="compact">`, a Skeleton or an error. |
| `dateTime` | `string` |  | ISO timestamp for `time`. |
| `defaultExpanded` | `boolean` | `true; in an EmailThread only the newest and unread` | Open at first. |
| `details` | `ReactNode` |  | Own content for the recipient details, instead of the generated list. |
| `draftLabel` | `ReactNode` |  | Replaces "Not sent" on a draft. In a node, `<strong>` gets the brand color. |
| `email` | `string` |  | The real address of the sender. Always pass it for a received email: it is what tells a false sender. |
| `footer` | `ReactNode` |  | Under the body: Reply and Forward, or Send and Edit on a draft. |
| `isExpanded` | `boolean` |  | Controlled open state. Any expansion prop, or an EmailThread, makes the email collapsible; a draft never is. |
| `isHighlighted` | `boolean` | `false` | Flash after a jump, and open when collapsed. The app clears it to replay. |
| `isUnread` | `boolean` | `false` | Not read yet: a stronger name and a dot. Starts open in an EmailThread. |
| `meta` | `ReactNode` |  | Status beside the date, such as "Opened" or a button. Changes are announced. |
| `onExpandedChange` | `((expanded: boolean) => void)` |  | The email was opened or closed. |
| `onOpen` | `(() => void)` |  | Open a draft for editing, by pressing its body. |
| `onOpenAttachment` | `((item: AttachmentItem) => void)` |  | Open a file from `attachments`. |
| `onQuotedExpandedChange` | `((expanded: boolean) => void)` |  | The quoted part opened or closed; load it here. |
| `onRetry` | `(() => void)` |  | Send a failed email again. |
| `openLabel` | `string` | `"Edit draft"` | Name of that action. |
| `quoted` | `ReactNode` |  | Earlier correspondence behind a "…" button. Rendered on first opening. |
| `senderLabel` | `ReactNode` |  | Role beside the name, for example "Team". Text becomes a Badge. |
| `snippet` | `string` | `` the start of `text` `` | The line shown while collapsed. |
| `status` | `EmailStatus` |  | Where an email from the app is on its way. |
| `subject` | `string` |  | Heading of an email on its own. In an EmailThread it shows in the details only. |
| `text` | `string` |  | Plain text body: line breaks stay and http(s) addresses become links. |
| `time` | `string` |  | Date and time, formatted by the app. |
| `to` | `readonly EmailContact[]` | `[]` | Recipients: the "to me, Anna" line sums them up, the details list them. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |

## Examples

### Thread

The newest and unread emails are open, the others are one row each, and older ones fold into one line.

Usage fragment · Supply the application values shown below.

```tsx
<EmailThread subject="Delivery is late" time="Today, 09:12">
  <EmailMessage sender="Anna Visser" senderLabel="Team" email="anna@trailhead.example" time="Yesterday" text="The new delivery is confirmed for Friday." />
  <EmailMessage isUnread sender="Mark de Boer" email="mark@trailhead.example"
    to={[{ email: "support@trailhead.example", isMe: true }]} cc={[{ email: "tom@trailhead.example", name: "Tom" }]}
    time="Today, 09:12" text="Friday works, but only before noon." />
</EmailThread>
```

### HTML with a wide table

An email on its own, with its subject. Pass HTML you have sanitised in Prose; a wide table scrolls inside the email.

Usage fragment · Supply the application values shown below.

```tsx
<EmailMessage subject={email.subject} sender={email.from.name} email={email.from.email} to={email.to} time={formatDate(email.sentAt)} dateTime={email.sentAt} meta={<Badge size="sm" tone="success">Opened</Badge>}>
  <Prose density="compact" dangerouslySetInnerHTML={{ __html: email.sanitizedHtml }} />
</EmailMessage>
```

### List of threads

Each thread is one row and opens in place. The content is rendered on first opening, so a component in it can load the body and show a skeleton or an error.

Usage fragment · Supply the application values shown below.

```tsx
<EmailThread subject={thread.subject} count={thread.count} sender={thread.lastSender} time={thread.lastTime} isUnread={thread.unread} meta={<Badge size="sm" tone="danger">Bounced</Badge>} defaultExpanded={false}>
  {thread.emails.map((email) => (
    <EmailMessage key={email.id} sender={email.sender} time={email.time} snippet={email.snippet} isUnread={email.unread}
      quoted={email.hasQuote ? <EmailQuote id={email.id} /> : undefined}>
      <EmailBody id={email.id} />
    </EmailMessage>
  ))}
</EmailThread>
```

### Sending and drafts

Failed with a retry, sending, and a prepared email that has not been sent. Press the text of the draft to edit it.

Usage fragment · Supply the application values shown below.

```tsx
<EmailMessage status="failed" onRetry={retry} sender="Anna Visser" time="09:40" text="The driver will call you." />
<EmailMessage status="draft" sender="Anna Visser" text={draft.text} onOpen={edit} footer={<><Button onPress={send}>Send</Button><Button variant="outline" onPress={edit}>Edit</Button></>} />
```

### Email and chat in one timeline

The bubble is a chat message, the full-width layout is an email.

Usage fragment · Supply the application values shown below.

```tsx
<ChatMessageGroup direction="in" sender="Mark de Boer">
  <ChatBubble messageId="1" sender="Mark de Boer" time="08:58" direction="in" text="Did you see my email?" />
</ChatMessageGroup>
<EmailMessage subject="Friday, before noon please" sender="Mark de Boer" email="mark@trailhead.example" time="09:12" text="Friday works, but only before noon." />
```

## Tokens

- `--foreground` — Role: primary text tier on page, raised and overlay surfaces. Primary text and icons. (oklch(0.165 0.005 75) / dark oklch(0.95 0.0029 75))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.72 0.0066 75))
- `--border-subtle` — Quiet separators inside a surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 5.5%))
- `--background-hover` — Hover state layer for rows, menu items and ghost controls. Translucent: stacks on any surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 8%))
- `--background-brand` — Light, opaque brand tint, for a panel or a selected row that covers other content. (color-mix(in srgb, oklch(0.548 0.205 269.41) 7%, oklch(1 0 75)) / dark color-mix(in srgb, oklch(0.548 0.205 269.41) 18%, oklch(0.165 0.005 75)))
- `--primary` — Role: brand action fill tier. Brand accent: primary buttons, focus, selection. (oklch(0.548 0.205 269.41))

## Related

- [ChatBubble](https://kit.revido.co/components/chat-bubble.md)
- [ChatThread](https://kit.revido.co/components/chat-thread.md)
- [MessagePreview](https://kit.revido.co/components/message-preview.md)
- [AttachmentList](https://kit.revido.co/components/attachment-list.md)
- [DescriptionList](https://kit.revido.co/components/description-list.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

- Slots: `senderLabel`, `details`, `meta`, `actions`, `children`, `quoted`, `attachments`, `footer`, `draftLabel`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "sender": {
      "type": "string",
      "description": "Name of the sender, also for an email from the own team. A name with \"@\" gives way to `email`, because it could pose as another address."
    },
    "email": {
      "type": "string",
      "description": "The real address of the sender. Always pass it for a received email: it is what tells a false sender."
    },
    "avatarSrc": {
      "type": "string",
      "description": "Picture of the sender; initials without one."
    },
    "avatarShape": {
      "type": "string",
      "enum": [
        "person",
        "company"
      ],
      "description": "`company` is a square with round corners."
    },
    "senderLabel": {
      "x-kit": "node",
      "description": "Role beside the name, for example \"Team\". Text becomes a Badge."
    },
    "to": {
      "type": "array",
      "items": {
        "$ref": "#/definitions/shared1"
      },
      "description": "Recipients: the \"to me, Anna\" line sums them up, the details list them.",
      "default": []
    },
    "cc": {
      "type": "array",
      "items": {
        "$ref": "#/definitions/shared1"
      },
      "description": "Copy recipients; the summary always mentions them.",
      "default": []
    },
    "bcc": {
      "type": "array",
      "items": {
        "$ref": "#/definitions/shared1"
      },
      "description": "Blind copy recipients, for an email from the app.",
      "default": []
    },
    "subject": {
      "type": "string",
      "description": "Heading of an email on its own. In an EmailThread it shows in the details only."
    },
    "details": {
      "x-kit": "node",
      "description": "Own content for the recipient details, instead of the generated list."
    },
    "time": {
      "type": "string",
      "description": "Date and time, formatted by the app."
    },
    "dateTime": {
      "type": "string",
      "description": "ISO timestamp for `time`."
    },
    "meta": {
      "x-kit": "node",
      "description": "Status beside the date, such as \"Opened\" or a button. Changes are announced."
    },
    "actions": {
      "x-kit": "node",
      "description": "Icon buttons at the end of the open header, such as reply and more."
    },
    "text": {
      "type": "string",
      "description": "Plain text body: line breaks stay and http(s) addresses become links."
    },
    "children": {
      "x-kit": "node",
      "description": "Body instead of `text`: sanitised HTML in `<Prose density=\"compact\">`, a Skeleton or an error."
    },
    "snippet": {
      "type": "string",
      "description": "The line shown while collapsed."
    },
    "quoted": {
      "x-kit": "node",
      "description": "Earlier correspondence behind a \"…\" button. Rendered on first opening."
    },
    "attachments": {
      "anyOf": [
        {
          "x-kit": "node"
        },
        {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "id": {
                "type": "string",
                "description": "Stable identity for list actions."
              },
              "name": {
                "type": "string",
                "description": "File name shown in the chip."
              },
              "type": {
                "type": "string",
                "description": "MIME type, used for the icon and the accessible description."
              },
              "size": {
                "type": "number",
                "description": "Bytes."
              },
              "status": {
                "type": "string",
                "enum": [
                  "uploading",
                  "ready",
                  "error"
                ],
                "description": "`uploading` shows progress; `error` shows `error` text and a retry if `onRetry` is given."
              },
              "progress": {
                "type": "number",
                "description": "0–100 while uploading."
              },
              "error": {
                "type": "string",
                "description": "Explanation of an upload failure."
              },
              "href": {
                "type": "string",
                "description": "Optional link to open or download the file (sent messages)."
              },
              "previewUrl": {
                "type": "string",
                "description": "Optional image preview URL for a sent card or composer chip."
              }
            },
            "required": [
              "id",
              "name",
              "type",
              "size"
            ],
            "additionalProperties": false
          }
        }
      ],
      "description": "Files for the Kit's cards, or one element that shows them."
    },
    "footer": {
      "x-kit": "node",
      "description": "Under the body: Reply and Forward, or Send and Edit on a draft."
    },
    "isUnread": {
      "type": "boolean",
      "description": "Not read yet: a stronger name and a dot. Starts open in an EmailThread.",
      "default": false
    },
    "status": {
      "type": "string",
      "enum": [
        "draft",
        "sending",
        "sent",
        "failed"
      ],
      "description": "Where an email from the app is on its way."
    },
    "draftLabel": {
      "x-kit": "node",
      "description": "Replaces \"Not sent\" on a draft. In a node, `<strong>` gets the brand color."
    },
    "openLabel": {
      "type": "string",
      "description": "Name of that action.",
      "default": "Edit draft"
    },
    "isHighlighted": {
      "type": "boolean",
      "description": "Flash after a jump, and open when collapsed. The app clears it to replay.",
      "default": false
    },
    "isExpanded": {
      "type": "boolean",
      "description": "Controlled open state. Any expansion prop, or an EmailThread, makes the email collapsible; a draft never is."
    },
    "defaultExpanded": {
      "type": "boolean",
      "description": "Open at first.",
      "default": true
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape."
    },
    "id": {
      "type": "string"
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true,
  "required": [
    "sender"
  ],
  "definitions": {
    "shared2": {
      "type": "boolean",
      "description": "The person reading: the summary says \"me\"."
    },
    "shared1": {
      "type": "object",
      "properties": {
        "isMe": {
          "$ref": "#/definitions/shared2"
        },
        "email": {
          "type": "string"
        },
        "name": {
          "type": "string"
        },
        "avatarSrc": {
          "type": "string"
        },
        "id": {
          "type": "string"
        }
      },
      "required": [
        "email"
      ],
      "additionalProperties": false
    }
  }
}
```

### Events

```json
[
  {
    "name": "onQuotedExpandedChange",
    "payload": {
      "type": "boolean"
    }
  },
  {
    "name": "onOpenAttachment",
    "payload": {
      "type": "object",
      "properties": {
        "id": {
          "type": "string",
          "description": "Stable identity for list actions."
        },
        "name": {
          "type": "string",
          "description": "File name shown in the chip."
        },
        "type": {
          "type": "string",
          "description": "MIME type, used for the icon and the accessible description."
        },
        "size": {
          "type": "number",
          "description": "Bytes."
        },
        "status": {
          "type": "string",
          "enum": [
            "uploading",
            "ready",
            "error"
          ],
          "description": "`uploading` shows progress; `error` shows `error` text and a retry if `onRetry` is given."
        },
        "progress": {
          "type": "number",
          "description": "0–100 while uploading."
        },
        "error": {
          "type": "string",
          "description": "Explanation of an upload failure."
        },
        "href": {
          "type": "string",
          "description": "Optional link to open or download the file (sent messages)."
        },
        "previewUrl": {
          "type": "string",
          "description": "Optional image preview URL for a sent card or composer chip."
        }
      },
      "required": [
        "id",
        "name",
        "type",
        "size"
      ],
      "additionalProperties": false
    }
  },
  {
    "name": "onRetry",
    "payload": {
      "type": "object",
      "properties": {},
      "additionalProperties": false
    }
  },
  {
    "name": "onOpen",
    "payload": {
      "type": "object",
      "properties": {},
      "additionalProperties": false
    }
  },
  {
    "name": "onExpandedChange",
    "payload": {
      "type": "boolean"
    }
  }
]
```

## Candidates

- `email-message/thread` — The newest and unread emails are open, the others are one row each, and older ones fold into one line.
- `email-message/email-and-chat-in-one-timeline#email-message` — The bubble is a chat message, the full-width layout is an email.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `ref` — DOM escape hatch or mounted reference; not settable.
- `onQuotedExpandedChange` — Event handler; use component events/actions with an app binding.
- `onOpenAttachment` — Event handler; use component events/actions with an app binding.
- `onRetry` — Event handler; use component events/actions with an app binding.
- `onOpen` — Event handler; use component events/actions with an app binding.
- `onExpandedChange` — Event handler; use component events/actions with an app binding.
