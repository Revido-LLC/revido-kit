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
import { LauncherButton } from "../../src/components/launcher-button/launcher-button";
import { Sidebar, SidebarContent, SidebarGroup, SidebarItem, SidebarProvider } from "../../src/components/sidebar/sidebar";
import { Home, Inbox } from "lucide-react";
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
  </main>;
}
createRoot(document.getElementById("root")!).render(<KitProvider locale={rtl ? "ar" : "en-GB"} motion={false}>{params.has("layers") ? <LayersFixture /> : params.has("geometry") ? <GeometryFixture /> : params.has("composer-placement") ? <PlacementFixture /> : <main className="mx-auto max-w-3xl space-y-6 p-4 text-foreground sm:p-8"><div className="text-lg font-medium">Message actions</div><ChatActionsExample /><div className="text-sm font-medium">Inline metadata · direct conversation</div><ChatThread variant="direct" messageIds={["short", "wrapped", "long", "rich", "attachment"]} className="h-80"><ChatDaySeparator>Today</ChatDaySeparator><ChatMessageGroup sender="Jan" direction="in"><ChatBubble messageId="short" sender="Jan" time="17:57" direction="in" text={rtl ? "مرحبا" : "Hi"} /><ChatBubble messageId="wrapped" sender="Jan" time="17:58" direction="in" text={rtl ? "هذا نص طويل للتحقق من التفاف السطر الأخير ومكان الوقت" : "The preview is ready. Can you review the welcome screen with me tomorrow morning?"} status="read" edited /><ChatBubble messageId="long" sender="Jan" time="17:59" direction="in" text={"Superlongunbrokenword".repeat(7)} /><ChatBubble messageId="rich" sender="Jan" time="18:00" direction="in" text="Rich body summary" bodyClassName="[&_p]:m-0"><p>A <strong>rich body</strong> with block composition.</p></ChatBubble><ChatBubble messageId="attachment" sender="Jan" time="18:01" direction="in" text="Here it is" attachments={[{ id: "doc", kind: "document", name: "Brief.pdf", size: "240 KB" }]} /></ChatMessageGroup></ChatThread></main>}</KitProvider>);
