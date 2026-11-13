"use client";

import { Bell, Check, Clock, LockKeyhole, TriangleAlert, Users } from "lucide-react";
import { useRef } from "react";
import { defineExamples } from "../../lib/examples";
import { Badge } from "../badge/badge";
import { Button } from "../button/button";
import { Conversation, ConversationOutlineMenu } from "../conversation";
import { Message } from "../message";
import { PageBar } from "./page-bar";
import { PageHeader } from "./page-header";
import { PageProvider } from "./page-context";
import { Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarHeader, SidebarItem, SidebarProvider, SidebarToggle, SidebarTrigger } from "../sidebar";

type SaveState = "saved" | "saving" | "not-saved" | "failed";
type Audience = "Only you" | "Slack transcript" | "Shared project";

function Bar({ save, audience, title = "Portal access overview" }: { save: SaveState; audience: Audience; title?: string }) {
  const saveControl = save === "failed" ? <span className="inline-flex items-center gap-1 text-xs text-warning"><TriangleAlert aria-hidden className="size-3" /><span className="hidden md:inline">Save failed</span><Button size="xs" variant="ghost" aria-label="Retry saving">Retry</Button></span>
    : save === "saving" ? <span className="inline-flex items-center gap-1 text-xs text-foreground-tertiary"><Clock aria-hidden className="size-3" /><span className="hidden md:inline">Saving…</span><span className="sr-only md:hidden">Saving</span></span>
    : save === "not-saved" ? <span className="inline-flex items-center gap-1 text-xs text-foreground-tertiary"><Clock aria-hidden className="size-3" /><span className="hidden md:inline">Not saved yet</span><span className="sr-only md:hidden">Not saved yet</span></span>
    : <span className="inline-flex items-center text-xs text-foreground-tertiary"><Check aria-hidden className="size-3" /><span className="sr-only">Saved</span></span>;
  const context = audience === "Shared project" ? "Acme Mobile App" : audience === "Slack transcript" ? "Imported from #projects" : "Private conversation";
  return <div className="w-full rounded-card border border-border-subtle bg-background text-foreground"><PageProvider>
    <PageBar crumbs={title === "Portal access overview" ? [{ label: title }] : [{ label: "Projects", href: "#" }, { label: title }]} leading={<Button variant="ghost" size="icon-sm" aria-label="Open sidebar">☰</Button>} trailing={<Button variant="ghost" size="icon-sm" aria-label="Notifications"><Bell aria-hidden /></Button>} />
    <PageHeader title={title} accessory={<><Badge size="sm" tone="neutral" variant="soft">{audience === "Only you" ? <LockKeyhole aria-hidden /> : audience === "Shared project" ? <Users aria-hidden /> : null}{audience}</Badge><span aria-hidden className="text-foreground-tertiary">·</span><span className="min-w-16 max-w-16 truncate text-xs text-foreground-tertiary md:max-w-32" title={context}>{context}</span>{saveControl}</>} secondaryActions={[{ label: "Sources" }]} secondaryActionsFrom="lg" overflowActions={[{ label: "Export" }, { label: "Cost and usage" }]} />
  </PageProvider></div>;
}

function OutlineBar() {
  const logRef = useRef<HTMLDivElement>(null);
  const questions = [{ targetId: "outline-scope", label: "What changed in scope?" }, { targetId: "outline-owner", label: "Who owns the handoff?" }];
  return <PageProvider><PageBar crumbs={[{ label: "Portal access overview" }]} trailing={<Button variant="ghost" size="icon-sm" aria-label="Notifications"><Bell aria-hidden /></Button>} />
    <PageHeader title="Portal access overview" overflowMenuLeading={<ConversationOutlineMenu items={questions} scrollContainer={logRef} />} secondaryActions={[{ label: "Sources" }]} overflowActions={[{ label: "Export" }]} />
    <Conversation className="h-64" logRef={logRef} outline={questions}>
      <Message id="outline-scope" from="user">What changed in scope?</Message><Message from="assistant">The review moved to Friday.</Message>
      <Message id="outline-owner" from="user">Who owns the handoff?</Message><Message from="assistant">The operations lead owns it.</Message>
    </Conversation>
  </PageProvider>;
}

function HeaderWithSidebar() {
  return <SidebarProvider><div className="flex h-96 w-full overflow-hidden rounded-card border border-border-subtle bg-background text-foreground">
    <Sidebar aria-label="Rev navigation"><SidebarHeader>Rev</SidebarHeader><SidebarContent><SidebarGroup label="Rev"><SidebarItem href="#overview" isActive>Overview</SidebarItem><SidebarItem href="#recent">Recent chats</SidebarItem></SidebarGroup></SidebarContent><SidebarFooter><SidebarToggle /></SidebarFooter></Sidebar>
    <main className="min-w-0 flex-1"><PageProvider><PageBar crumbs={[{ label: "Portal access overview" }]} leading={<SidebarTrigger />} trailing={<Button variant="ghost" size="icon-sm" aria-label="Notifications"><Bell aria-hidden /></Button>} /><PageHeader title="Portal access overview" accessory={<Badge size="sm" tone="neutral" variant="soft">Only you</Badge>} overflowActions={[{ label: "Export" }]} /></PageProvider></main>
  </div></SidebarProvider>;
}

export const { meta, examples } = defineExamples(
  {
    component: "PageHeader", category: "layout", status: "beta",
    description: "Page title, accessory and actions registered in the shell bar; the overflow draft keeps one menu at every width.",
    whenToUse: ["A page needs its title and actions in the shared PageBar.", "Use overflowActions for actions that belong in one menu at every width."],
    whenNotToUse: ["A second body heading that repeats the bar title.", "View switches and filters; put those in ViewToolbar."],
    keyboard: ["Tab through the bar after the sidebar trigger, then the accessory and actions.", "Enter or Space opens the single overflow menu; Escape returns to its trigger."],
    tokens: ["header-height", "background", "foreground-tertiary", "warning", "border-subtle"],
    related: ["PageBar", "SidebarItem", "Badge", "Menu", "Conversation"],
    preview: () => <Bar save="saved" audience="Only you" />,
  },
  [
    { name: "Save states", description: "Saved, saving, not saved yet and save failed with Retry. Resize the preview to 320 or 375 to inspect title stacking and the far-right ⋯.", render: () => <div className="flex w-full flex-col gap-3"><Bar save="saved" audience="Only you" /><Bar save="saving" audience="Only you" /><Bar save="not-saved" audience="Only you" /><Bar save="failed" audience="Only you" /></div>, code: `<PageHeader title={title} accessory={<>{audienceBadge}{context}{saveState}</>} secondaryActionsFrom="lg" secondaryActions={[{ label: "Sources", onPress: openSources }]} overflowActions={[{ label: "Export", onPress: exportChat }]} />` },
    { name: "Audience states", description: "Only you, Slack transcript and Shared project keep the audience visible at every width; project scope follows the badge.", render: () => <div className="flex w-full flex-col gap-3"><Bar save="saved" audience="Only you" /><Bar save="saved" audience="Slack transcript" /><Bar save="saved" audience="Shared project" /></div>, code: `<PageHeader title={title} accessory={<><Badge>{audience}</Badge><span>{scope}</span></>} overflowActions={actions} />` },
    { name: "Non-Rev project baseline", description: "At a 375-wide viewport, the Projects accessory stacks under its title and the ⋯ follows Notifications; other routes keep their own search and account controls.", render: () => <Bar title="Acme Mobile App — delivery and implementation" save="saved" audience="Shared project" />, code: `<PageBar crumbs={[{ label: "Projects", href: "/dash/projects" }, { label: project.name }]} trailing={<AppControls />} /><PageHeader title={project.name} accessory={<ProjectBadge />} overflowActions={projectActions} />` },
    { name: "Your questions first in the single menu", description: "At every width the submenu is first inside the page ⋯; the margin outline appears only when its container has room. Open the menu to inspect its order.", render: () => <OutlineBar />, code: `<PageHeader title="Portal access overview" overflowMenuLeading={<ConversationOutlineMenu items={questions} scrollContainer={logRef} />} secondaryActions={[{ label: "Sources" }]} overflowActions={[{ label: "Export" }]} />` },
    { name: "Page header with sidebar", description: "A combined navigation and header scene for checking keyboard order on the page and in the phone sheet.", render: () => <HeaderWithSidebar />, code: `<SidebarProvider><Sidebar aria-label="Rev navigation">…</Sidebar><PageProvider><PageBar leading={<SidebarTrigger />} /><PageHeader title="Portal access overview" /></PageProvider></SidebarProvider>` },
  ],
);
