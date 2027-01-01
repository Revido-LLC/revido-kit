/**
 * Stages this site draws itself, because the Kit's own example for the part does not show the part, or shows it without
 * the thing it belongs to. Here is the code people copy; showcase/stages.tsx draws exactly the same thing.
 */
export const SITE_STAGES: Readonly<Record<string, string>> = {
  'chat-system-notice': `<ChatThread messageIds={["1", "2"]}>
  <ChatBubble messageId="1" sender="Hanna Vos" direction="in" time="17:55" text="Can Leo help with the order?" />
  <ChatSystemNotice>Leo Brandt joined the chat</ChatSystemNotice>
  <ChatBubble messageId="2" sender="Leo Brandt" direction="in" time="17:58" text="Yes, I have it here." />
</ChatThread>`,
  'chat-unread-divider': `<ChatThread messageIds={["1", "2"]}>
  <ChatBubble messageId="1" sender="You" direction="out" time="17:57" text="It arrives today." status="read" />
  <ChatUnreadDivider count={1}>1 new message</ChatUnreadDivider>
  <ChatBubble messageId="2" sender="Hanna Vos" direction="in" time="17:58" text="Lovely, thank you." />
</ChatThread>`,
  'message-copy-button': `<div className="flex items-center gap-2">
  <p>{answer}</p>
  <MessageCopyButton text={answer} />
</div>`,
  'message-mark': `<Message from="assistant" author="Assistant" avatar={<MessageMark tone="brand" />}>
  Two orders are late: 48213 and 48220.
</Message>`,
  'table-footer': `<Table>
  <TableHeader>
    <TableRow><TableHead>Flower</TableHead><TableHead align="end">Stems</TableHead></TableRow>
  </TableHeader>
  <TableBody>
    <TableRow><TableCell>White tulips</TableCell><TableCell align="end">480</TableCell></TableRow>
    <TableRow><TableCell>Winter roses</TableCell><TableCell align="end">160</TableCell></TableRow>
  </TableBody>
  <TableFooter>
    <TableRow><TableCell>Total</TableCell><TableCell align="end">640</TableCell></TableRow>
  </TableFooter>
</Table>`,
  'page-count': `<div className="flex items-center gap-2">
  <span className="font-medium">Clients</span>
  <PageCount title="Clients" count={18} />
</div>`,
  'stat-group': `<StatGroup
  aria-label="Order 48213"
  items={[
    { label: "Stems", value: 480 },
    { label: "Boxes", value: 12 },
    { label: "Weight", value: "38 kg" },
  ]}
/>`,
  'conversation-outline': `const log = useRef<HTMLDivElement>(null);
const questions = [
  { targetId: "late", label: "How many orders are late?" },
  { targetId: "friday", label: "Can we move both to Friday?" },
];

<Conversation logRef={log} outline={questions}>
  <Message id="late" from="user">How many orders are late?</Message>
  <Message from="assistant" author="Assistant">Two: 48213 and 48220.</Message>
  <Message id="friday" from="user">Can we move both to Friday?</Message>
  <Message from="assistant" author="Assistant">Yes, the courier has room.</Message>
</Conversation>`,
  'conversation-outline-button': `const log = useRef<HTMLDivElement>(null);
const questions = [
  { targetId: "late", label: "How many orders are late?" },
  { targetId: "friday", label: "Can we move both to Friday?" },
];

<ConversationOutlineButton items={questions} scrollContainer={log} />
<Conversation logRef={log}>
  <Message id="late" from="user">How many orders are late?</Message>
  <Message from="assistant" author="Assistant">Two: 48213 and 48220.</Message>
  <Message id="friday" from="user">Can we move both to Friday?</Message>
  <Message from="assistant" author="Assistant">Yes, the courier has room.</Message>
</Conversation>`,
  'conversation-outline-menu': `const log = useRef<HTMLDivElement>(null);
const questions = [
  { targetId: "late", label: "How many orders are late?" },
  { targetId: "friday", label: "Can we move both to Friday?" },
];

<PageProvider>
  <PageBar crumbs={[{ label: "Late orders" }]} />
  <PageHeader
    title="Late orders"
    overflowMenuLeading={<ConversationOutlineMenu items={questions} scrollContainer={log} />}
    overflowActions={[{ label: "Export" }]}
  />
</PageProvider>`,
  reveal: `<div className="animate-enter-stagger flex flex-wrap gap-3">
  <Reveal><Card padding="md">Draw the route</Card></Reveal>
  <Reveal><Card padding="md">Check the bridge</Card></Reveal>
  <Reveal><Card padding="md">Invite the group</Card></Reveal>
</div>`,
  'review-summary-button': `<ReviewRow
  context={<p>Hanna asks if her bouquet is ready.</p>}
  summary={<ReviewSummaryButton onPress={openReply}>“Yes, you can pick it up from 14:00.”</ReviewSummaryButton>}
  review={<Button>Send reply</Button>}
/>`,
  'review-values': `<ReviewRow
  context={<p>Change the delivery of order 48213.</p>}
  summary={<ReviewValues items={[
    { label: "Day", value: "Friday", emphasis: true },
    { label: "Address", value: "Damrak 12" },
  ]} />}
  review={<Button>Approve</Button>}
/>`,
  'checkbox-indicator': `<div className="flex gap-3">
  <span className="flex size-8 items-center justify-center rounded-control bg-primary text-primary-foreground">
    <CheckboxIndicator isSelected isIndeterminate={false} />
  </span>
  <span className="flex size-8 items-center justify-center rounded-control bg-primary text-primary-foreground">
    <CheckboxIndicator isSelected={false} isIndeterminate />
  </span>
</div>`,
  'chat-composer-shell': `<ChatComposerShell
  top={<ChatReplyPreview sender="Hanna Vos" text="Is my bouquet on its way?" onCancel={cancelReply} />}
  editor={<Textarea aria-label="Reply" placeholder="Write a reply" />}
  trailing={<Button>Send</Button>}
/>`,
  'attachment-list': `<AttachmentList
  aria-label="Files"
  variant="chip"
  items={[
    { id: "price", name: "price-list.pdf", type: "application/pdf", size: 245760 },
    { id: "photo", name: "flowers.png", type: "image/png", size: 912000 },
    { id: "notes", name: "delivery-notes.md", type: "text/markdown", size: 2048 },
  ]}
  onRemove={removeFile}
/>`,
  'kit-provider': `<KitProvider locale="en-US">
  <DateText value="2026-12-30" format="date" />
  <Amount value={1895.5} format={{ style: "currency", currency: "EUR" }} />
</KitProvider>

<KitProvider locale="nl-NL">
  <DateText value="2026-12-30" format="date" />
  <Amount value={1895.5} format={{ style: "currency", currency: "EUR" }} />
</KitProvider>`,
  slot: `<Slot className="rounded-control bg-primary px-3 py-2 font-medium text-primary-foreground">
  <span>Your own element</span>
</Slot>`,
};

export const EDITOR_BRIEF = `## Winter routes

The snow came early, so @[Nora Lind](user:nora) checks every route **before Friday**. Write what you find here, or type / for a table, a list or a picture.

- [x] Measure the Ridge loop
- [ ] Call the hut at km 6
- [ ] Update the map

> The bridge at km 6 stays closed until spring.`;

/** The code for the Editor stage, which has the controls of the Kit's own one and a document worth editing. */
export const editorCode = ({variant, readOnly}: {variant?: unknown; readOnly?: unknown}) => `import { Editor } from '@revido/kit/editor';
import type { ReferenceSource } from '@revido/kit/editor';

const people: ReferenceSource = {
  id: "user",
  label: "People",
  search: (query, { signal }) => searchPeople(query, signal),
};
const markdown = \`${EDITOR_BRIEF}\`;

<Editor
  aria-label="Plan for the winter routes"${variant && variant !== 'inline' ? `\n  variant="${String(variant)}"` : ''}${readOnly === true ? '\n  readOnly' : ''}
  sources={[people]}
  defaultMarkdown={markdown}
/>`;
