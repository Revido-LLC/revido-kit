"use client";

import { Archive, Clock, PencilLine } from "lucide-react";
import { defineExamples } from "../../lib/examples";
import { Avatar } from "../avatar/avatar";
import { Badge } from "../badge/badge";
import { Button } from "../button/button";
import { ListView } from "../list-view/list-view";
import { ConversationRow } from "./conversation-row";

const rowActions = (
  <>
    <Button variant="quiet" size="icon-sm" aria-label="Snooze"><Clock aria-hidden /></Button>
    <Button variant="quiet" size="icon-sm" aria-label="Archive"><Archive aria-hidden /></Button>
  </>
);

function Inbox() {
  return (
    <ListView aria-label="Conversations" defaultSelectedKeys={["hanna"]} disallowEmptySelection className="w-full max-w-sm">
      <ConversationRow
        id="hanna"
        leading={<Avatar size="xl" name="Hanna Vos" />}
        title="Hanna Vos"
        time="10:32"
        preview="Is my bike ready today?"
        reply={{ icon: <PencilLine />, text: "Reply ready: new chain and brake pads", value: "€ 84.50" }}
        owner={<Avatar size="sm" name="Milan Peters" />}
        actions={rowActions}
        isUnread
      />
      <ConversationRow
        id="tom"
        leading={<Avatar size="xl" name="Tom Okafor" />}
        title="Tom Okafor"
        time="09:15"
        preview="Rear wheel makes a clicking noise"
        labels={<Badge size="sm" tone="warning">Workshop</Badge>}
        actions={rowActions}
        isUnread
      />
      <ConversationRow
        id="club"
        leading={<Avatar size="xl" shape="company" name="Riverside Cycling Club" />}
        title="Riverside Cycling Club"
        time="Yesterday"
        preview="Spring check for twelve bikes"
        reply={{ text: "You: I can take six on Monday." }}
        actions={rowActions}
      />
      <ConversationRow
        id="ana"
        leading={<Avatar size="xl" name="Ana Lima" />}
        title="Ana Lima"
        time="Yesterday"
        preview="Invoice for the new saddle"
        notice={{ text: "Sending…", action: <Button variant="outline" size="sm">Undo</Button> }}
        actions={rowActions}
      />
    </ListView>
  );
}

export const { meta, examples } = defineExamples(
  {
    component: "ConversationRow",
    samples: {
      ConversationRow: `<ListView aria-label="Inbox">
  <ConversationRow id="alex" title="Alex" preview="Can we meet on Monday?" time="10:24" leading={<Avatar name="Alex" />} isUnread />
</ListView>`,
    },
    category: "data-display",
    status: "beta",
    description: "Inbox row for a ListView: who, when, about what, and the reply that waits.",
    whenToUse: ["Lists of conversations, tickets or emails."],
    whenNotToUse: ["Tasks and records with properties: use ListRow."],
    keyboard: ["↑ / ↓ move between rows, Enter or Space selects, → reaches the row's actions."],
    tokens: ["background-selected", "radius-card"],
    related: ["ListView", "ThreadHeader", "Avatar"],
    preview: () => <ListView aria-label="Conversations" className="w-full"><ConversationRow id="hanna" leading={<Avatar size="xl" name="Hanna Vos" />} title="Hanna Vos" time="10:32" preview="Is my bike ready today?" isUnread /></ListView>,
    playground: () => <Inbox />,
  },
  [
    {
      name: "Inbox",
      description: "Unread, prepared and answered conversations. Point at a row, or select it, to see its actions.",
      render: () => <Inbox />,
      code: `<ListView aria-label="Conversations" items={conversations} selectedKeys={[openId]} onSelectionChange={open} disallowEmptySelection>
  {(item) => (
    <ConversationRow
      id={item.id}
      leading={<Avatar size="xl" name={item.name} src={item.photo} />}
      title={item.name}
      time={item.time}
      preview={item.lastMessage}
      labels={item.isUrgent ? <Badge size="sm" tone="warning">Workshop</Badge> : undefined}
      reply={item.draft ? { icon: <PencilLine />, text: item.draft, value: item.amount } : undefined}
      owner={<Avatar size="sm" name={item.owner} />}
      notice={item.isSending ? { text: "Sending…", action: <Button variant="outline" size="sm" onPress={() => undo(item.id)}>Undo</Button> } : undefined}
      actions={<Button variant="quiet" size="icon-sm" aria-label="Archive" onPress={() => archive(item.id)}><Archive /></Button>}
      isUnread={item.isUnread}
    />
  )}
</ListView>`,
    },
    {
      name: "Two preview lines",
      description: "`comfortable` shows more of the message where the list has room.",
      render: () => (
        <ListView aria-label="Tickets" className="w-full max-w-sm">
          <ConversationRow id="tom" density="comfortable" leading={<Avatar size="xl" name="Tom Okafor" />} title="Tom Okafor" time="09:15" preview="The rear wheel makes a clicking noise when I ride uphill, and it gets louder in the lowest gear." isWaiting />
          <ConversationRow id="ana" density="comfortable" leading={<Avatar size="xl" name="Ana Lima" />} title="Ana Lima" time="Mon" />
        </ListView>
      ),
      code: `<ConversationRow id={ticket.id} density="comfortable" title={ticket.name} time={ticket.time} preview={ticket.message} isWaiting />`,
    },
  ],
);
