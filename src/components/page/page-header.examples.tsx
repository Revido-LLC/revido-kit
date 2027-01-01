"use client";

import { Bell, Check, CircleDot, LoaderCircle, LockKeyhole, MessageSquareText, TriangleAlert, Users } from "lucide-react";
import { useRef, type ReactNode } from "react";
import { defineExamples } from "../../lib/examples";
import { Badge } from "../badge/badge";
import { Button } from "../button/button";
import { Icon } from "../icon/icon";
import { Conversation, ConversationOutlineMenu } from "../conversation";
import { Message } from "../message";
import { PageBar } from "./page-bar";
import { PageHeader } from "./page-header";
import { PageProvider } from "./page-context";
import { Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarHeader, SidebarItem, SidebarProvider, SidebarToggle, SidebarTrigger, useSidebar } from "../sidebar";
import { MessageGroup, MessageMark } from "../message";
import { EditorComposer } from "../../editor/composer";
import { ModelPicker } from "../model-picker/model-picker";
import { ContextMeter } from "../context-meter/context-meter";

// Live examples sit inside a documentation page, so their bars take a headingLevel and their content is a div: the
// page keeps one h1, one banner and one main.

type SaveState = "saved" | "saving" | "not-saved" | "failed";
type Audience = "Only you" | "Slack transcript" | "Shared project";

function SidebarColumn({ children }: { children: ReactNode }) {
  const { collapsed } = useSidebar();
  return <div className={collapsed ? "w-(--sidebar-width-collapsed) shrink-0 max-md:hidden" : "w-(--sidebar-width) shrink-0 max-md:hidden"}>{children}</div>;
}

function Bar({ save, audience, title = "Portal access overview", headingLevel = 4 }: { save: SaveState; audience: Audience; title?: string; headingLevel?: 2 | 4 }) {
  const saveControl = save === "failed" ? <span className="inline-flex items-center gap-1 text-xs text-warning"><Icon as={TriangleAlert} size="xs" tone="inherit" /><span className="hidden md:inline">Save failed</span><Button size="xs" variant="ghost" aria-label="Retry saving">Retry</Button></span>
    : save === "saving" ? <span className="inline-flex items-center gap-1 text-xs text-foreground-tertiary"><Icon as={LoaderCircle} size="xs" tone="inherit" className="animate-spin motion-reduce:animate-none" /><span className="hidden md:inline">Saving…</span><span className="sr-only md:hidden">Saving</span></span>
    : save === "not-saved" ? <span className="inline-flex items-center gap-1 text-xs text-foreground-tertiary"><Icon as={CircleDot} size="xs" tone="inherit" /><span className="hidden md:inline">Not saved yet</span><span className="sr-only md:hidden">Not saved yet</span></span>
    : <span className="inline-flex items-center text-xs text-foreground-tertiary"><Icon as={Check} size="xs" tone="inherit" /><span className="sr-only">Saved</span></span>;
  const context = audience === "Shared project" ? "Willow Mobile App" : audience === "Slack transcript" ? "Imported from #projects" : "Private conversation";
  return <div className="w-full rounded-card border border-border-subtle bg-background text-foreground"><PageProvider>
    <PageBar headingLevel={headingLevel} crumbs={title === "Portal access overview" ? [{ label: title }] : [{ label: "Projects", href: "#" }, { label: title }]} leading={<Button variant="ghost" size="icon-sm" aria-label="Open sidebar">☰</Button>} trailing={<Button variant="ghost" size="icon-sm" aria-label="Notifications"><Bell aria-hidden /></Button>} />
    <PageHeader title={title} accessory={<><Badge size="sm" tone="neutral" variant="soft">{audience === "Only you" ? <LockKeyhole aria-hidden /> : audience === "Shared project" ? <Users aria-hidden /> : <MessageSquareText aria-hidden />}{audience}</Badge><span aria-hidden className="text-foreground-tertiary">·</span><span className="min-w-(--size-step-16) max-w-(--size-step-16) truncate text-xs text-foreground-tertiary md:max-w-(--size-step-32)" title={context}>{context}</span>{saveControl}</>} secondaryActions={[{ label: "Sources" }]} secondaryActionsFrom="lg" overflowActions={[{ label: "Export" }, { label: "Cost and usage" }]} />
  </PageProvider></div>;
}

function InlineBar({ width }: { width: 320 | 375 }) {
  const title = "Willow Mobile App — delivery and implementation";
  return <div style={{ width }} className="max-w-full rounded-card border border-border-subtle bg-background text-foreground"><PageProvider>
    <PageBar headingLevel={4} crumbs={[{ label: title }]} leading={<Button variant="ghost" size="icon-sm" aria-label="Open sidebar">☰</Button>} trailing={<Button variant="ghost" size="icon-sm" aria-label="Notifications"><Bell aria-hidden /></Button>} />
    <PageHeader title={title} accessoryPlacement="inline" accessory={<Badge size="sm" tone="neutral" variant="soft">Only you</Badge>} overflowActions={[{ label: "Export" }]} />
  </PageProvider></div>;
}

function OutlineBar() {
  const logRef = useRef<HTMLDivElement>(null);
  const questions = [{ targetId: "outline-scope", label: "What changed in scope?" }, { targetId: "outline-owner", label: "Who owns the handoff?" }];
  return <PageProvider><PageBar headingLevel={4} crumbs={[{ label: "Portal access overview" }]} trailing={<Button variant="ghost" size="icon-sm" aria-label="Notifications"><Bell aria-hidden /></Button>} />
    <PageHeader title="Portal access overview" overflowMenuLeading={<ConversationOutlineMenu items={questions} scrollContainer={logRef} />} secondaryActions={[{ label: "Sources" }]} overflowActions={[{ label: "Export" }]} />
    <div className="flex h-(--size-step-64) flex-col"><Conversation logRef={logRef} outline={questions}>
      <Message id="outline-scope" from="user">What changed in scope?</Message><Message from="assistant">The review moved to Friday.</Message>
      <Message id="outline-owner" from="user">Who owns the handoff?</Message><Message from="assistant">The operations lead owns it.</Message>
    </Conversation></div>
  </PageProvider>;
}

function HeaderWithSidebar() {
  return <SidebarProvider><div className="flex h-(--size-step-96) w-full overflow-hidden rounded-card border border-border-subtle bg-background text-foreground">
    <SidebarColumn><Sidebar aria-label="Assistant navigation"><SidebarHeader>Assistant</SidebarHeader><SidebarContent><SidebarGroup label="Assistant"><SidebarItem href="#overview" isActive>Overview</SidebarItem><SidebarItem href="#recent">Recent chats</SidebarItem></SidebarGroup></SidebarContent><SidebarFooter><SidebarToggle /></SidebarFooter></Sidebar></SidebarColumn>
    <div className="min-w-0 flex-1"><PageProvider><PageBar headingLevel={4} crumbs={[{ label: "Portal access overview" }]} leading={<SidebarTrigger />} trailing={<Button variant="ghost" size="icon-sm" aria-label="Notifications"><Bell aria-hidden /></Button>} /><PageHeader title="Portal access overview" accessory={<Badge size="sm" tone="neutral" variant="soft">Only you</Badge>} overflowActions={[{ label: "Export" }]} /></PageProvider></div>
  </div></SidebarProvider>;
}

function RevPageFocusScene() {
  const logRef = useRef<HTMLDivElement>(null);
  const questions = [{ targetId: "focus-scope", label: "What changed in scope?" }, { targetId: "focus-owner", label: "Who owns the handoff?" }];
  const answer = Array.from({ length: 8 }, (_, index) => `Step ${index + 1}: The operations lead owns the handoff and will confirm the revised scope with the project team before the next client review.`);
  return <SidebarProvider><div className="flex h-(--size-step-160) w-full overflow-hidden rounded-card border border-border-subtle bg-background text-foreground">
    <SidebarColumn><Sidebar aria-label="Assistant navigation"><SidebarHeader>Assistant</SidebarHeader><SidebarContent><SidebarGroup label="Assistant"><SidebarItem onPress={() => {}}>← Workspace</SidebarItem><SidebarItem onPress={() => {}}>New chat</SidebarItem><SidebarItem onPress={() => {}}>Search chats</SidebarItem><SidebarItem onPress={() => {}}>Work</SidebarItem><SidebarItem onPress={() => {}}>Reports</SidebarItem><SidebarItem onPress={() => {}}>More</SidebarItem></SidebarGroup><SidebarGroup label="Recents"><SidebarItem onPress={() => {}} isActive>Portal access overview</SidebarItem><SidebarItem onPress={() => {}}>View more</SidebarItem></SidebarGroup></SidebarContent><SidebarFooter><SidebarToggle /></SidebarFooter></Sidebar></SidebarColumn>
    <div className="flex min-w-0 flex-1 flex-col"><PageProvider><PageBar headingLevel={4} crumbs={[{ label: "Portal access overview" }]} leading={<SidebarTrigger />} trailing={<><Button variant="ghost" size="icon-sm" aria-label="Search Revido">⌕</Button><Button variant="ghost" size="icon-sm" aria-label="Assistant">✦</Button><Button variant="ghost" size="icon-sm" aria-label="Theme">◐</Button><Button variant="ghost" size="icon-sm" aria-label="Notifications"><Bell aria-hidden /></Button><Button variant="ghost" size="icon-sm" aria-label="Account">A</Button></>} />
      <PageHeader title="Portal access overview" accessory={<><Badge size="sm" tone="neutral" variant="soft"><LockKeyhole aria-hidden />Only you</Badge><span tabIndex={0} aria-label="Scope: Private conversation" className="truncate text-xs text-foreground-tertiary outline-none focus-visible:ring-2 focus-visible:ring-ring">Private conversation</span><Button variant="ghost" size="xs" aria-label="Retry saving">Retry</Button></>} secondaryActions={[{ label: "Sources" }]} overflowActions={[{ label: "Export" }]} overflowMenuLeading={<ConversationOutlineMenu items={questions} scrollContainer={logRef} />} />
      <Conversation className="min-h-0 flex-1" logRef={logRef} outline={questions} footer={<EditorComposer aria-label="Ask the assistant" attachAction={{ onFiles: () => {} }} sendAction={{ label: "Send", onPress: () => {} }} footer={{ left: <ModelPicker models={[{ id: "sonnet", label: "Claude Sonnet 5 (2026-11)", shortLabel: "Claude Sonnet 5", vendor: "Anthropic", contextLength: 200000 }]} value="sonnet" onChange={() => {}} />, right: <ContextMeter value={85} label="~21k left" showLabel="from-warning" tooltipText="85% used" /> }} />}>
        <Message id="focus-scope" from="user">What changed in scope?</Message><Message from="assistant" author="Assistant" avatar={<MessageMark tone="brand" />}>The review moved to Friday.</Message><Message id="focus-owner" from="user">Who owns the handoff?</Message>
        <MessageGroup sentAt="2026-11-11T09:53:00Z" now={new Date("2026-11-11T12:00:00Z")} timeZone="UTC" model="Claude Sonnet 5" copyTexts={[answer.join("\n\n")]}><Message from="assistant" author="Assistant" avatar={<MessageMark tone="brand" />} meta="floating" hideTimeRow model="Claude Sonnet 5" copyText={answer.join("\n\n")}><div className="flex flex-col gap-3">{answer.map((part) => <p key={part}>{part}</p>)}</div></Message></MessageGroup>
        <Message from="assistant" author="Assistant" identity="hidden"><div className="flex flex-col gap-3">{answer.map((part) => <p key={part}>{part}</p>)}</div></Message>
      </Conversation>
    </PageProvider></div>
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
    preview: () => <Bar save="saved" audience="Only you" headingLevel={2} />,
  },
  [
    { name: "Save states", description: "Saved, saving, not saved yet and save failed with Retry. Resize the preview to 320 or 375 to inspect default title stacking and the far-right ⋯.", render: () => <div className="flex w-full flex-col gap-3"><Bar save="saved" audience="Only you" /><Bar save="saving" audience="Only you" /><Bar save="not-saved" audience="Only you" /><Bar save="failed" audience="Only you" /></div>, code: `<PageHeader title={title} accessory={<>{audienceBadge}{context}{saveState}</>} secondaryActionsFrom="lg" secondaryActions={[{ label: "Sources", onPress: openSources }]} overflowActions={[{ label: "Export", onPress: exportChat }]} />` },
    { name: "Audience states", description: "Only you, Slack transcript and Shared project keep the audience visible at every width; project scope follows the badge.", render: () => <div className="flex w-full flex-col gap-3"><Bar save="saved" audience="Only you" /><Bar save="saved" audience="Slack transcript" /><Bar save="saved" audience="Shared project" /></div>, code: `<PageHeader title={title} accessory={<><Badge>{audience}</Badge><span>{scope}</span></>} overflowActions={actions} />` },
    { name: "Non-assistant project baseline", description: "At a 375-wide viewport, the Projects accessory stacks under its title and the ⋯ follows Notifications; other routes keep their own search and account controls.", render: () => <Bar title="Willow Mobile App — delivery and implementation" save="saved" audience="Shared project" />, code: `<PageBar crumbs={[{ label: "Projects", href: "/dash/projects" }, { label: project.name }]} trailing={<AppControls />} /><PageHeader title={project.name} accessory={<ProjectBadge />} overflowActions={projectActions} />` },
    { name: "Your questions last in the single menu", description: "The question list follows the page actions in ⋯. On phones it replaces the menu content with a Back row; on desktop it opens beside the menu.", render: () => <OutlineBar />, code: `<PageHeader title="Portal access overview" overflowMenuLeading={<ConversationOutlineMenu items={questions} scrollContainer={logRef} />} secondaryActions={[{ label: "Sources" }]} overflowActions={[{ label: "Export" }]} />` },
    { name: "Page header with sidebar", description: "A combined navigation and header scene for checking keyboard order on the page and in the phone sheet.", render: () => <HeaderWithSidebar />, code: `<SidebarProvider><div className="w-(--sidebar-width) shrink-0 max-md:hidden"><Sidebar aria-label="Assistant navigation">…</Sidebar></div><PageProvider><PageBar crumbs={[{ label: "Portal access" }]} leading={<SidebarTrigger />} /><PageHeader title="Portal access overview" /></PageProvider></SidebarProvider>` },
    { name: "Assistant page focus order", description: "A composed Kit page with the assistant sidebar, bar, outline, grouped answer and composer for recording keyboard order.", render: () => <RevPageFocusScene />, code: `<SidebarProvider><div className="w-(--sidebar-width) shrink-0 max-md:hidden"><Sidebar aria-label="Assistant navigation">…</Sidebar></div><PageProvider><PageBar crumbs={crumbs} /><PageHeader title={title} /><Conversation outline={questions} footer={<EditorComposer />}>…</Conversation></PageProvider></SidebarProvider>` },
    { name: "Inline accessory at 320px", description: "The title truncates beside the badge in one row at 320px; focus or hover the title to read it in full.", render: () => <InlineBar width={320} />, code: `<div style={{ width: 320 }}><PageProvider><PageBar crumbs={[{ label: title }]} /><PageHeader title={title} accessoryPlacement="inline" accessory={<Badge>Only you</Badge>} /></PageProvider></div>` },
    { name: "Inline accessory at 375px", description: "The same title and badge stay on one row at 375px.", render: () => <InlineBar width={375} />, code: `<div style={{ width: 375 }}><PageProvider><PageBar crumbs={[{ label: title }]} /><PageHeader title={title} accessoryPlacement="inline" accessory={<Badge>Only you</Badge>} /></PageProvider></div>` },
  ],
);
