import { createRoot } from "react-dom/client";
import { useRef } from "react";
import { KitProvider } from "../../src/providers/kit-provider";
import { ChatActionsExample } from "../../src/components/chat/chat-message-actions.examples";
import { ChatBubble, ChatDaySeparator, ChatMessageGroup } from "../../src/components/chat/chat";
import { ChatThread } from "../../src/components/chat/chat-thread";
import { EditorComposer } from "../../src/editor/composer";
import { Editor } from "../../src/editor/editor";
import { Dialog } from "../../src/components/dialog/dialog";
import { Link } from "../../src/components/link/link";
import { Button } from "../../src/components/button/button";
import { Input } from "../../src/components/input/input";
import { Badge } from "../../src/components/badge/badge";
import { Callout } from "../../src/components/callout/callout";
import { Notice, type NoticeTone } from "../../src/components/notice/notice";
import { LauncherButton } from "../../src/components/launcher-button/launcher-button";
import { Sidebar, SidebarContent, SidebarGroup, SidebarItem, SidebarProvider } from "../../src/components/sidebar/sidebar";
import { Conversation } from "../../src/components/conversation/conversation";
import { Message } from "../../src/components/message/message";
import { Disclosure } from "../../src/components/disclosure/disclosure";
import { RecordDrawer } from "../../src/components/record-drawer/record-drawer";
import { RecordSection } from "../../src/components/record-drawer/record-section";
import { PropertyField, PropertyGrid } from "../../src/components/property/property-field";
import { PropertySelect } from "../../src/components/property/property-select";
import { PropertyValue } from "../../src/components/property/property-value";
import { PropertyLink } from "../../src/components/property/property-link";
import { PropertyToggle } from "../../src/components/property/property-toggle";
import { DescriptionList } from "../../src/components/description-list/description-list";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "../../src/components/card/card";
import { StatGroup } from "../../src/components/stat-group/stat-group";
import { Switch } from "../../src/components/switch/switch";
import { DatePicker } from "../../src/components/date-picker/date-picker";
import { ChevronDown, Home, Inbox } from "lucide-react";
import "./style.css";
const params = new URLSearchParams(location.search);
document.documentElement.classList.toggle("dark", params.get("theme") === "dark");
const rtl = params.has("rtl");
const oneAgentStatus = params.get("status") === "agents";
document.documentElement.dir = rtl ? "rtl" : "ltr";
const placementSources = [
  { id: "person", label: "People", search: async () => Array.from({ length: 15 }, (_, index) => ({ id: `p${index}`, label: `Person ${index} with a long full name that should truncate in the menu`, description: `Full summary for Person ${index} that also needs truncation` })) },
  { id: "deal", label: "Deals", search: async () => [{ id: "acme", label: "Acme retainer" }] },
  { id: "agent", label: "Agents", trigger: "$", search: async () => oneAgentStatus ? [] : Array.from({ length: 15 }, (_, index) => ({ id: `a${index}`, label: `Agent ${index}` })) },
  { id: "skill", label: "Skills", trigger: "/", search: async () => Array.from({ length: 15 }, (_, index) => ({ id: `s${index}`, label: `Skill ${index}` })) },
];
/** Conversation outline over the log surface: six gutter lines, the first current. */
const OUTLINE_QUESTIONS = ["Scope", "Risks", "Budget", "Staffing", "Timeline", "Next steps"].map((label, index) => ({ targetId: `outline-q${index}`, label: `${label}?` }));
function OutlineFixture() {
  const logRef = useRef<HTMLDivElement>(null);
  return <main className="flex h-screen bg-background text-foreground"><Conversation logRef={logRef} outline={OUTLINE_QUESTIONS}>
    {OUTLINE_QUESTIONS.map((question) => <Message key={question.targetId} id={question.targetId} from="user">{question.label}</Message>)}
  </Conversation></main>;
}

function PlacementFixture() {
  const composerRef = useRef<HTMLDivElement>(null);
  const surface = params.get("composer-placement");
  const visualHeight = Number(params.get("visual-height") || window.innerHeight);
  const top = surface === "home" ? 300 : visualHeight - (surface === "panel" ? 110 : 132);
  return <main data-surface={surface} className="min-h-screen bg-background text-foreground">
    <div style={{ position: "absolute", top, left: surface === "panel" ? Math.max(12, window.innerWidth - 500) : 16, width: surface === "panel" ? Math.min(480, window.innerWidth - 24) : Math.min(720, window.innerWidth - 32) }}>
      <EditorComposer containerRef={composerRef} menuAnchorRef={composerRef} aria-label="Rev message" menuPlacement="auto" slashCommands={false} sources={placementSources} triggerMenus={{ "@": { label: "People and records", filters: [
        { id: "people", label: "People", sourceIds: ["person"], typeWords: ["person", "people"] },
        { id: "clients", label: "Clients", sourceIds: ["client"], typeWords: ["client", "clients"] },
        { id: "projects", label: "Projects", sourceIds: ["project"], typeWords: ["project", "projects"] },
        { id: "deals", label: "Deals", sourceIds: ["deal"], typeWords: ["deal", "deals"] },
        { id: "proposals", label: "Proposals", sourceIds: ["proposal"], typeWords: ["proposal", "proposals"] },
        { id: "work", label: "Work", sourceIds: ["task", "feature"], typeWords: ["work", "task", "tasks", "feature", "features"] },
        { id: "meetings", label: "Meetings", sourceIds: ["meeting"], typeWords: ["meeting", "meetings"] },
        { id: "docs", label: "Docs", sourceIds: ["doc"], typeWords: ["doc", "docs"] },
      ] }, "$": { label: "Agents", ...(oneAgentStatus ? { emptyAction: { label: "No agents available in Rev yet · Set up agents", onAction: () => {} } } : {}) }, "/": { label: "Skills", footer: <div className="px-2 py-1 text-xs text-foreground-tertiary">8 skills aren't in Rev's index · <Link href="/manage-skills" target="_blank" external>Manage skills</Link></div> } }} />
    </div>
  </main>;
}
/** A modal panel with an editor: popovers the editor opens (format bar) must render above the panel. */
function LayersFixture() {
  return <Dialog isOpen size="lg" aria-label="Feature details"><div className="p-6"><Editor defaultMarkdown={"Shoppers re-enter their card on every order."} /></div></Dialog>;
}

/** Rendered geometry the Kit promises: one control height per size, square rail items. */
function GeometryFixture() {
  return <main className="flex gap-8 bg-background p-6 text-foreground">
    <SidebarProvider collapsed onCollapsedChange={() => {}}>
      <div className="h-(--size-step-96)"><Sidebar aria-label="Main"><SidebarContent><SidebarGroup label="Workspace"><SidebarItem icon={<Home />} isActive>Home</SidebarItem><SidebarItem icon={<Inbox />}>Inbox</SidebarItem></SidebarGroup></SidebarContent></Sidebar></div>
    </SidebarProvider>
    <div className="flex flex-col items-start gap-3">
      {(["sm", "md", "lg"] as const).map((size) => <Button key={size} data-geometry={`button-${size}`} size={size} variant="outline">Search</Button>)}
      {(["icon-sm", "icon", "icon-lg"] as const).map((size) => <Button key={size} data-geometry={`button-${size}`} size={size} variant="ghost" aria-label="Add"><Home /></Button>)}
      <LauncherButton data-geometry="launcher" className="w-(--size-step-120)" leading={<span className="flex size-full rounded-full bg-primary" />} title="Ask Rev anything…" description="Projects · clients · meetings · docs" shortcut="mod+j" />
      {(["sm", "md", "lg"] as const).map((size) => <Input key={size} data-geometry={`input-${size}`} size={size} aria-label={`Input ${size}`} />)}
    </div>
    <div className="flex w-(--size-step-192) flex-col gap-3">
      <Callout data-geometry="callout-banner" layout="banner" tone="warning" density="compact" collapsible defaultExpanded title="Viewing the portal as Petra" summary={<Badge size="sm">View only</Badge>} description="Changes are blocked until you allow them." actions={<><Button variant="outline" size="sm">Allow changes</Button><Button size="sm">Back to customers</Button></>} />
    </div>
  </main>;
}

/** Every Button size, spaced so neighbouring hit areas never overlap; one is placed by the caller with `absolute`. */
const TOUCH_SIZES = ["xs", "sm", "md", "lg", "icon-xs", "icon-sm", "icon", "icon-lg"] as const;
function TouchFixture() {
  return <main className="relative flex h-(--size-step-96) flex-col items-start gap-(--size-step-16) bg-background p-(--size-step-8) text-foreground">
    {TOUCH_SIZES.map((size) => size.startsWith("icon")
      ? <Button key={size} data-touch={size} size={size} variant="outline" aria-label="Add"><Home /></Button>
      : <Button key={size} data-touch={size} size={size} variant="outline">Search</Button>)}
    <Button data-touch="placed" size="sm" variant="outline" className="absolute end-(--size-step-8) top-(--size-step-8)">Placed</Button>
  </main>;
}

/** A disclosure placed inside padded content: the container owns the inline padding. */
function DisclosureFixture() {
  return <main className="flex flex-col gap-8 bg-background p-6 text-foreground">
    <div data-geometry="disclosure-container" className="w-(--size-step-96) px-(--size-step-5)">
      <Disclosure inset="none" title="Activity" defaultExpanded>
        <p data-geometry="disclosure-body">Outer panel content</p>
        <Disclosure inset="none" title="Entries" density="compact" defaultExpanded><p data-geometry="disclosure-nested-body">Nested panel content</p></Disclosure>
      </Disclosure>
    </div>
    <div data-geometry="disclosure-description" className="w-(--size-step-96)">
      <Disclosure title="Approvals" count={2} description="Who signed off, and when. Stays visible while the section is collapsed." defaultExpanded={false}>Body</Disclosure>
    </div>
    <div data-geometry="disclosure-wrapped" className="w-(--size-step-48)">
      <Disclosure title="A deliberately long disclosure title that wraps onto several lines" count={3} defaultExpanded>Body</Disclosure>
    </div>
  </main>;
}

function Wrapped({ title }: { title: string }) { return <RecordSection title={title}><PropertyGrid><PropertyField label="Wrapped"><PropertyValue>Present</PropertyValue></PropertyField></PropertyGrid></RecordSection>; }
function RailFixture() {
  const rail = <>
    <RecordSection title="Direct" defaultExpanded><PropertyGrid>
      <PropertyField label="Parent"><PropertyValue>Portal</PropertyValue></PropertyField>
      <PropertyField label="Owner"><PropertyValue isEmpty>Unassigned</PropertyValue></PropertyField>
      <PropertyField label="Milestone"><PropertySelect label="Milestone" value={null} onChange={() => {}} options={[]} placeholder="No milestone" /></PropertyField>
      <PropertyField label="QA"><PropertySelect label="QA" value="ready" onChange={() => {}} options={[{ id: "ready", label: "Ready" }]} /></PropertyField>
      <PropertyField label="Preview"><PropertyLink label="Preview" value="" onChange={() => {}} /></PropertyField>
      <PropertyField label="Due"><DatePicker aria-label="Due date" variant="ghost" /></PropertyField>
      <PropertyField label="Credential" isEmpty><Button variant="ghost" size="sm">Add credential <ChevronDown /></Button></PropertyField>
      <PropertyField label="Public"><Switch aria-label="Public" /></PropertyField>
      <PropertyField label="Billable"><PropertyToggle label="Billable" isSelected={false} onChange={() => {}} /></PropertyField>
      <PropertyField label="Action"><Button variant="ghost" size="sm">Open board</Button></PropertyField>
      <PropertyField label="Ask"><Button variant="outline" size="sm">1 question</Button></PropertyField>
    </PropertyGrid><PropertySelect label="Committed" layout="field" value={null} onChange={() => {}} options={[]} placeholder="Add committed" /></RecordSection>
    <Wrapped title="Wrapped" />
    <RecordSection title="Nested host" defaultExpanded><RecordSection title="Nested" defaultExpanded><PropertyValue>Child</PropertyValue></RecordSection></RecordSection>
    <>{<RecordSection title="Fragment" defaultExpanded><StatGroup layout="rows" items={[{ label: "Steps", value: "3" }, { label: "Hours", value: null }, { label: "Recorded", value: <Button variant="ghost" size="sm">0 SP</Button> }, { label: "Custom", value: <span>4–7 SP</span> }]} /></RecordSection>}</>
    <p>Plain rail content</p>
    <RecordSection title="After plain" defaultExpanded><PropertyGrid><PropertyField label="Created"><PropertyValue>Today</PropertyValue></PropertyField></PropertyGrid></RecordSection>
  </>;
  return <main style={{ width: 960 }} className="bg-background text-foreground"><RecordDrawer embedded isOpen onOpenChange={() => {}} recordType="feature" title="Rail geometry" rail={rail}>
    <RecordSection title="Direct" defaultExpanded><p>Main direct body</p></RecordSection>
    <Wrapped title="Wrapped" />
    <RecordSection title="Nested host" defaultExpanded><RecordSection title="Nested" defaultExpanded><p>Child body</p></RecordSection></RecordSection>
    <><RecordSection title="Fragment" defaultExpanded><p>Main fragment body</p></RecordSection></>
    <p>Plain main content</p>
    <RecordSection title="After plain" defaultExpanded><p>Main final body</p></RecordSection>
  </RecordDrawer></main>;
}

/** Self-padded Cards (sm, md, lg) composed with a header, body and footer: the content must be inset once, by the Card's own padding. */
function CardPaddingFixture() {
  return <main className="flex flex-col gap-4 bg-background p-4 text-foreground" style={{ width: 420 }}>
    {(["sm", "md", "lg"] as const).map((padding) => <Card key={padding} padding={padding} data-fixture={`card-${padding}`}>
      <CardHeader><CardTitle><span data-part="title">Billing</span></CardTitle></CardHeader>
      <CardContent><p data-part="body">Not linked to Xero</p></CardContent>
      <CardFooter><span data-part="foot">Create in Xero</span></CardFooter>
    </Card>)}
  </main>;
}

/** A strong page-level Notice in a narrow (340) and a wide (900) container, plus every tone, independent of the viewport width. */
function NoticeStrongFixture() {
  const text = "Not linked to Xero: invoices from Xero cannot show this Client yet.";
  const tones: NoticeTone[] = ["neutral", "primary", "info", "success", "warning", "danger"];
  return <main className="flex flex-col gap-6 bg-background p-4 text-foreground">
    {[340, 900].map((width) => <div key={width} data-fixture={`strong-${width}`} style={{ width }}>
      <Notice emphasis="strong" tone="warning" action={{ label: "Go to Billing", href: "#billing" }}>{text}</Notice>
    </div>)}
    <div style={{ width: 600 }} className="flex flex-col gap-2">{tones.map((tone) => <Notice key={tone} emphasis="strong" tone={tone} action={{ label: "Go to Billing", href: "#billing" }}>{`${tone}: ${text}`}</Notice>)}</div>
    <div style={{ width: 600 }}><Notice emphasis="strong" tone="info">No action here, only the sentence.</Notice></div>
  </main>;
}

/** A narrow drawer whose breadcrumb is plain text (what an app passes when it has no Breadcrumbs items): it must stay on one line. */
function DrawerBreadcrumbFixture() {
  return <main style={{ width: 420 }} className="bg-background text-foreground"><RecordDrawer embedded isOpen onOpenChange={() => {}} recordType="invoice" title="INV-0035"
    breadcrumb={<span data-fixture="plain-breadcrumb" className="text-foreground-tertiary">Invoices / Orchard and Company International Holdings (Demo)</span>}>
    <p>Body</p>
  </RecordDrawer></main>;
}

/** DescriptionList in a container of a given width, independent of the viewport width. */
function DescriptionListFixture() {
  const width = Number(params.get("width") || 640);
  return <main className="bg-background p-4 text-foreground">
    <div data-fixture="description-list" style={{ width }}>
      <Card><CardContent><DescriptionList items={[
        { term: "Organisation", details: "Revido Studio B.V." },
        { term: "Status", details: <Badge tone="success">Connected</Badge> },
        { term: "Callback URL", details: "https://revido.example/api/integrations/xero/callback?state=" + "b6f1c2de4a57".repeat(12) },
        { term: "Billing contact", details: null },
      ]} /></CardContent></Card>
    </div>
  </main>;
}

/** A router Button and a reloadDocument Button side by side; the router records what it was asked to open. */
function DocumentLinkFixture() {
  const routed: string[] = [];
  (window as unknown as { __routed: string[] }).__routed = routed;
  return <KitProvider navigate={(href) => routed.push(href)} motion={false}><main className="flex gap-2 bg-background p-4 text-foreground">
    <Button href="/router-target">Router</Button>
    <Button href="/reload-target" reloadDocument>Document</Button>
    <Button href="/reload-target" reloadDocument disabled>Disabled</Button>
  </main></KitProvider>;
}
createRoot(document.getElementById("root")!).render(<KitProvider locale={rtl ? "ar" : "en-GB"} motion={false}>{params.has("notice-strong") ? <NoticeStrongFixture /> : params.has("card-padding") ? <CardPaddingFixture /> : params.has("drawer-breadcrumb") ? <DrawerBreadcrumbFixture /> : params.has("outline") ? <OutlineFixture /> : params.has("description-list") ? <DescriptionListFixture /> : params.has("document-link") ? <DocumentLinkFixture /> : params.has("touch") ? <TouchFixture /> : params.has("disclosure") ? <DisclosureFixture /> : params.has("rail") ? <RailFixture /> : params.has("layers") ? <LayersFixture /> : params.has("geometry") ? <GeometryFixture /> : params.has("composer-placement") ? <PlacementFixture /> : <main className="grid grid-cols-[minmax(0,44rem)] justify-center gap-6 p-4 text-foreground sm:p-8"><div className="text-lg font-medium">Message actions</div><ChatActionsExample /><div className="text-sm font-medium">Inline metadata · direct conversation</div><ChatThread variant="direct" messageIds={["short", "wrapped", "long", "rich", "attachment"]} className="h-80"><ChatDaySeparator>Today</ChatDaySeparator><ChatMessageGroup sender="Jan" direction="in"><ChatBubble messageId="short" sender="Jan" time="17:57" direction="in" text={rtl ? "مرحبا" : "Hi"} /><ChatBubble messageId="wrapped" sender="Jan" time="17:58" direction="in" text={rtl ? "هذا نص طويل للتحقق من التفاف السطر الأخير ومكان الوقت" : "The preview is ready. Can you review the welcome screen with me tomorrow morning?"} status="read" edited /><ChatBubble messageId="long" sender="Jan" time="17:59" direction="in" text={"Superlongunbrokenword".repeat(7)} /><ChatBubble messageId="rich" sender="Jan" time="18:00" direction="in" text="Rich body summary"><p className="m-0">A <strong>rich body</strong> with block composition.</p></ChatBubble><ChatBubble messageId="attachment" sender="Jan" time="18:01" direction="in" text="Here it is" attachments={[{ id: "doc", kind: "document", name: "Brief.pdf", size: "240 KB" }]} /></ChatMessageGroup></ChatThread></main>}</KitProvider>);
