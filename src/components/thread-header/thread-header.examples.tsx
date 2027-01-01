"use client";

import { ChevronDown, MoreHorizontal } from "lucide-react";
import { useState } from "react";
import { defineExamples } from "../../lib/examples";
import { Avatar } from "../avatar/avatar";
import { Badge } from "../badge/badge";
import { Button } from "../button/button";
import { Menu, MenuItem, MenuTrigger } from "../menu/menu";
import { ThreadHeader } from "./thread-header";

const TEAM = ["Milan Peters", "Ines Costa", "Jonas Berg"];

function OwnerAndMenu() {
  const [owner, setOwner] = useState(TEAM[0]!);
  return (
    <>
      <MenuTrigger>
        <Button variant="ghost" size="sm" aria-label={`Owner: ${owner}`}>
          <Avatar size="sm" name={owner} aria-hidden /><span className="hidden sm:inline">{owner.split(" ")[0]}</span><ChevronDown aria-hidden />
        </Button>
        <Menu aria-label="Owner" placement="bottom end" selectionMode="single" selectedKeys={[owner]} onSelectionChange={(keys) => setOwner(String([...keys][0] ?? owner))}>
          {TEAM.map((name) => <MenuItem key={name} id={name} leading={{ kind: "avatar", name }}>{name}</MenuItem>)}
        </Menu>
      </MenuTrigger>
      <MenuTrigger>
        <Button variant="ghost" size="icon-sm" aria-label="More actions"><MoreHorizontal aria-hidden /></Button>
        <Menu aria-label="More actions" placement="bottom end"><MenuItem>Mark as unread</MenuItem><MenuItem>Archive</MenuItem></Menu>
      </MenuTrigger>
    </>
  );
}

export const { meta, examples } = defineExamples(
  {
    component: "ThreadHeader",
    samples: {
      ThreadHeader: `<ThreadHeader title="Alex" description="Last seen today" leading={<Avatar name="Alex" />} actions={<Button size="sm">Assign</Button>} />`,
    },
    category: "layout",
    status: "beta",
    description: "The top of a conversation or record pane: who it is, one quiet line, and its actions.",
    whenToUse: ["Above a thread, email or record beside a list."],
    whenNotToUse: ["The page itself: use PageHeader."],
    keyboard: ["Tab moves through back and the actions."],
    tokens: ["border-subtle"],
    related: ["ConversationRow", "Conversation", "PageHeader"],
    preview: () => <ThreadHeader className="w-full" leading={<Avatar size="xl" name="Hanna Vos" />} title="Hanna Vos" description="Email" />,
    playground: () => <ThreadHeader className="w-full" leading={<Avatar size="xl" name="Hanna Vos" />} title="Hanna Vos" description="hanna@trailhead.example · Email" actions={<OwnerAndMenu />} />,
  },
  [
    {
      name: "Owner and more",
      description: "An owner picker and one menu keep the header calm; everything else goes in the menu.",
      render: () => <ThreadHeader className="w-full" leading={<Avatar size="xl" name="Hanna Vos" />} title="Hanna Vos" labels={<Badge size="sm" tone="warning">Workshop</Badge>} description="hanna@trailhead.example · Email" actions={<OwnerAndMenu />} />,
      code: `<ThreadHeader
  leading={<Avatar size="xl" name={person.name} src={person.photo} />}
  title={person.name}
  labels={<Badge size="sm" tone="warning">Workshop</Badge>}
  description={person.email}
  actions={<><OwnerPicker value={ownerId} onChange={setOwner} /><MoreMenu /></>}
/>`,
    },
    {
      name: "Back on a phone",
      description: "Where the thread covers the list, `onBack` returns to it. `backUntil` hides the button once both fit.",
      render: () => <ThreadHeader className="w-full max-w-sm" onBack={() => {}} backLabel="Back to conversations" leading={<Avatar size="xl" shape="company" name="Riverside Cycling Club" />} title="Riverside Cycling Club, youth department" description="Spring check for twelve bikes" actions={<Button variant="ghost" size="icon-sm" aria-label="More actions"><MoreHorizontal aria-hidden /></Button>} />,
      code: `<ThreadHeader title={thread.name} description={thread.subject} onBack={closeThread} backLabel="Back to conversations" backUntil="md" />`,
    },
  ],
);
