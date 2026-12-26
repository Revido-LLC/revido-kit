import { Archive, Clock, FileText, Home, MoreHorizontal, PencilLine, Settings } from "lucide-react";
import { Component, useState, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { AppFrame, AuthLayout, Callout, Card, CardContent, CardDescription, CardHeader, CardTitle, DataTable, EmptyState, ListRowGroup, StatCard, StatCardAction, Switch, TextField, AttachmentCard, AttachmentChip, AttachmentList, Avatar, AvatarGroup, Badge, Button, ChatBubble, ChatMessageGroup, ChatReplyPreview, Checkbox, Chip, ComposerSurface, Conversation, ConversationRow, CountChip, DraftStatus, EmailMessage, EmailThread, FilterBar, KitProvider, ListView, Menu, MenuItem, OneTimeCodeField, RadioGroup, RadioGroupItem, RecipientFields, Sidebar, SidebarAccount, SidebarContent, SidebarFooter, SidebarGroup, SidebarHeader, SidebarItem, SidebarProvider, SidebarSection, SidebarToggle, SidebarTrigger, ThreadHeader, type FilterValue, type RecipientFieldsValue } from "../../src";
import "./style.css";

/** The parts of an inbox with the longest, shortest, strangest and emptiest content. `?part=rows|header|email|chat|composer|chips|text|table|frame`, `&dark`, `&dir=rtl`. */
const params = new URLSearchParams(location.search);
const rtl = params.get("dir") === "rtl";
document.documentElement.classList.toggle("dark", params.has("dark"));
document.documentElement.dir = rtl ? "rtl" : "ltr";

const LONG = "Maximiliana Alexandrina von Hohenzollern-Sigmaringen-Lichtenau";
const EMAIL = "maximiliana.von.hohenzollern-sigmaringen-lichtenau@international-logistics-department.example";
const URL_TEXT = `https://example.com/${"a1b2c3d4e5f6".repeat(9)}`;
const GERMAN = "Rechnungsempfängeradressänderungsbestätigung";
const FRENCH = "Demande de renouvellement de l'abonnement professionnel";
const HUGE = 1_234_567_890;
const BROKEN = "/no-such-picture.png";
const NAMES = ["J", LONG, EMAIL, "عبد الرحمن بن محمد بن عبد العزيز الأنصاري", "יעל בן־דוד־כהן", "歐陽娜娜司馬相如諸葛亮", "กรุงเทพมหานครอมรรัตนโกสินทร์มหินทรา", "🚀👍🎉", ""];
const actions = <><Button variant="quiet" size="icon-sm" aria-label="Snooze"><Clock aria-hidden /></Button><Button variant="quiet" size="icon-sm" aria-label="Archive"><Archive aria-hidden /></Button></>;
const file = (id: string, name: string, extra = {}) => ({ id, name, type: "application/pdf", size: HUGE, ...extra });
const files = [file("a", `${GERMAN}-${GERMAN}-2026.pdf`), file("b", "a"), file("c", `${"x".repeat(80)}.pdf`), file("d", LONG, { size: 0 })];

class Boundary extends Component<{ children: ReactNode }, { error?: Error }> {
  state: { error?: Error } = {};
  static getDerivedStateFromError(error: Error) { return { error }; }
  render() { return this.state.error ? <pre data-crash>{String(this.state.error)}</pre> : this.props.children; }
}

function Recipients() {
  const people = NAMES.filter(Boolean).map((name, index) => ({ name, email: index === 2 ? EMAIL : `p${index}@example.com` }));
  const [value, setValue] = useState<RecipientFieldsValue>({ to: people, cc: [{ email: EMAIL }], bcc: [] });
  return <RecipientFields value={value} onChange={setValue} variant="plain" />;
}

function Filters() {
  const options = NAMES.filter(Boolean).map((name) => ({ value: name, label: name }));
  const [value, setValue] = useState<FilterValue>({ [GERMAN]: { operator: "is", values: [LONG, EMAIL] }, one: { operator: "is", values: ["J"] }, all: { operator: "is", values: options.map(({ value }) => value) } });
  return <FilterBar fields={[{ id: GERMAN, label: GERMAN, options }, { id: "one", label: "J", options }, { id: "all", label: FRENCH, options }]} value={value} onChange={setValue} />;
}

const PARTS: Record<string, () => ReactNode> = {
  rows: () => (
    <ListView aria-label="Conversations" defaultSelectedKeys={["1"]}>
      {NAMES.map((name, index) => <ConversationRow key={index} id={String(index)} leading={<Avatar size="xl" name={name} src={index === 1 ? BROKEN : undefined} />} title={name || EMAIL} time={index % 2 ? "Donnerstag, 31. Dezember 2026" : "9:41"} preview={index % 3 === 0 ? URL_TEXT : `${GERMAN} ${FRENCH}`} labels={<><Badge size="sm">{GERMAN}</Badge><Badge size="sm" tone="warning">{FRENCH}</Badge></>} reply={{ icon: <PencilLine />, text: index % 2 ? EMAIL : GERMAN, value: "CHF 1,234,567,890.00" }} owner={<Avatar size="sm" name={name} />} actions={actions} isUnread={index % 2 === 0} isWaiting={index % 3 === 0} notice={index % 2 ? undefined : { text: `${GERMAN} ${URL_TEXT}`, action: <Button variant="secondary" size="sm">Bestätigung anfordern</Button> }} density={index % 4 === 0 ? "comfortable" : "default"} />)}
      <ConversationRow id="bare" title="J" />
      <ConversationRow id="empty" title="J" preview="" time="" labels={null} reply={undefined} owner={null} />
    </ListView>
  ),
  header: () => (
    <div className="flex flex-col gap-6">
      {[...NAMES.filter(Boolean)].map((name) => <ThreadHeader key={name} onBack={() => {}} backLabel="Back" leading={<Avatar size="xl" name={name} />} title={name} labels={<><Badge size="sm">{GERMAN}</Badge><Badge size="sm">{FRENCH}</Badge></>} description={`${EMAIL} · ${GERMAN}`} actions={<><Button variant="secondary" size="sm">Bestätigung anfordern</Button><Button variant="ghost" size="icon-sm" aria-label="More"><MoreHorizontal aria-hidden /></Button></>} />)}
      <ThreadHeader title="J" />
    </div>
  ),
  email: () => (
    <div className="flex flex-col gap-6">
      {NAMES.filter(Boolean).map((name) => <EmailMessage key={name} sender={name} email={EMAIL} avatarSrc={BROKEN} senderLabel={GERMAN} to={NAMES.filter(Boolean).map((to, index) => ({ name: to, email: `${index}${EMAIL}` }))} cc={[{ email: EMAIL }]} bcc={[]} subject={`${GERMAN} ${URL_TEXT}`} time="Donnerstag, 31. Dezember 2026, 23:59" text={`${name}\n\n${URL_TEXT}\n\n${EMAIL} ${GERMAN.repeat(3)}`} quoted={URL_TEXT} attachments={files} actions={actions} unread status="failed" onRetry={() => {}} defaultExpanded />)}
      <EmailMessage sender="J" />
      <EmailMessage sender="J" to={[]} text="" attachments={[]} defaultExpanded />
      <EmailThread subject={`${LONG} ${URL_TEXT}`} meta={<Badge>{GERMAN}</Badge>} count={HUGE} sender={LONG} time="Donnerstag, 31. Dezember 2026"><EmailMessage sender={LONG} snippet={URL_TEXT} time="Donnerstag, 31. Dezember 2026" /><EmailMessage sender={EMAIL} snippet="" /></EmailThread>
    </div>
  ),
  chat: () => (
    <div className="flex flex-col gap-4">
      {NAMES.filter(Boolean).map((name, index) => <ChatMessageGroup key={name} direction={index % 2 ? "out" : "in"} sender={name} avatarSrc={BROKEN} showSender originLabel={GERMAN}>
        <ChatBubble messageId={`m${index}`} sender={name} direction={index % 2 ? "out" : "in"} time="31.12.2026, 23:59 Uhr" edited status={index % 2 ? "failed" : undefined} onRetry={() => {}} text={index % 3 === 0 ? `${URL_TEXT} ${GERMAN.repeat(2)}` : name} quote={{ messageId: "m0", sender: LONG, text: URL_TEXT }} onQuoteClick={() => {}} reactions={[{ emoji: "👍", count: HUGE, selected: true }, { emoji: "👩‍👩‍👧‍👦", count: 0 }]} attachments={[{ id: "f", kind: "document", name: `${"x".repeat(80)}.pdf`, size: "1.234.567.890 GB" }, { id: "g", kind: "unavailable", label: GERMAN + GERMAN }]} />
      </ChatMessageGroup>)}
      <ChatBubble messageId="one" sender="J" direction="in" text="J" />
      <ChatBubble messageId="none" sender="J" direction="out" text="" reactions={[]} attachments={[]} />
      <ChatBubble messageId="draft" sender={LONG} direction="out" status="draft" draftLabel={`${GERMAN} ${FRENCH}`} onOpen={() => {}} text={URL_TEXT} />
      <ChatReplyPreview sender={LONG} text={URL_TEXT} onCancel={() => {}} />
    </div>
  ),
  composer: () => (
    <div className="flex flex-col gap-6">
      {(["flat", "raised"] as const).map((elevation) => <ComposerSurface key={elevation} elevation={elevation} header={<><DraftStatus status="ready" /><Recipients /></>} footer={{ left: <><Button variant="ghost" size="icon-sm" aria-label="Snooze"><Clock aria-hidden /></Button><Button variant="ghost" size="sm">Joindre un justificatif</Button></>, right: <><Button variant="ghost">Bearbeiten</Button><Button>Bestätigung senden</Button></> }}>{`${LONG}\n\n${URL_TEXT}\n\n${EMAIL}${GERMAN.repeat(3)}`}</ComposerSurface>)}
      <ComposerSurface>{""}</ComposerSurface>
    </div>
  ),
  chips: () => (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2">{NAMES.filter(Boolean).map((name) => <Chip key={name} leading={<Avatar size="xs" name={name} />} onRemove={() => {}}>{name}</Chip>)}<Chip onPress={() => {}}>{URL_TEXT}</Chip></div>
      <Filters />
      <div className="flex flex-wrap gap-2">{NAMES.filter(Boolean).map((name) => <Badge key={name} tone="category-1">{name}</Badge>)}</div>
      <div className="flex flex-wrap gap-2">{[0, 1, 99, 100, HUGE].map((count) => <CountChip key={count} count={count} />)}<CountChip count={HUGE} max={HUGE} /></div>
      <div className="flex flex-wrap gap-2">{NAMES.map((name) => <Avatar key={name} name={name} src={BROKEN} size="xl" />)}<Avatar name={null} /><Avatar name="   " /><AvatarGroup max={3}>{NAMES.map((name) => <Avatar key={name} name={name} />)}</AvatarGroup></div>
      <div className="grid min-w-0 grid-cols-[repeat(auto-fill,minmax(min(100%,16rem),1fr))] gap-2">{files.map((item) => <AttachmentCard key={item.id} item={item} onOpen={() => {}} />)}</div>
      <div className="flex flex-wrap gap-2">{files.map((item) => <AttachmentChip key={item.id} item={{ ...item, status: "error" as const, error: `${GERMAN} ${FRENCH}` }} onRetry={() => {}} onRemove={() => {}} />)}</div>
      <AttachmentList items={files} variant="card" /><AttachmentList items={[]} />
    </div>
  ),
};

PARTS.text = () => (
  <div className="flex flex-col gap-4">
    {[EMAIL, URL_TEXT, GERMAN, "J"].map((text) => <Card key={text}><CardHeader><CardTitle>{text}</CardTitle><CardDescription>{text}</CardDescription></CardHeader><CardContent><TextField label={text} description={text} errorMessage={text} isInvalid defaultValue={text} /><p>{text}</p></CardContent></Card>)}
    <div className="grid grid-cols-2 gap-3"><StatCard label={GERMAN} value={HUGE} action={<StatCardAction>{FRENCH}</StatCardAction>} /><StatCard label={EMAIL} value={0} detail={EMAIL} /></div>
    <ListRowGroup label={EMAIL} count={HUGE} />
    <OneTimeCodeField label={GERMAN} length={8} groupSize={4} size="lg" defaultValue="12345678" />
    <TextField label={GERMAN} description={EMAIL} />
    <Checkbox>{GERMAN}</Checkbox><Switch>{GERMAN}</Switch>
    <RadioGroup label={GERMAN}><RadioGroupItem value="a">{GERMAN}</RadioGroupItem><RadioGroupItem value="b">{EMAIL}</RadioGroupItem></RadioGroup>
    <Callout title={URL_TEXT}>{EMAIL}</Callout>
    <EmptyState icon={Archive} title={EMAIL} description={URL_TEXT} />
    <AuthLayout title={EMAIL} description={URL_TEXT}>{GERMAN}</AuthLayout>
  </div>
);
PARTS.table = () => (
  <DataTable aria-label="People" selectable data={NAMES.filter(Boolean).map((name, index) => ({ id: String(index), name, email: EMAIL, amount: HUGE }))} columnWidths={{ name: "9rem", email: "10rem", amount: "40rem" }}
    columns={[{ accessorKey: "name", header: GERMAN, enableSorting: true }, { accessorKey: "email", header: FRENCH, enableSorting: false }, { accessorKey: "amount", header: "Amount", cell: () => <span className="flex justify-end">0<span className="sr-only">Paid</span></span> }]} />
);

const root = createRoot(document.getElementById("root")!);
const part = params.get("part") ?? "rows";
const show = Object.hasOwn(PARTS, part) ? PARTS[part] : undefined;
if (part !== "frame" && typeof show !== "function") throw new Error(`There is no part ${part}. Use frame, ${Object.keys(PARTS).join(", ")}.`);
const nav = (
  <Sidebar aria-label="Main">
    <SidebarHeader><SidebarToggle /></SidebarHeader>
    <SidebarContent><SidebarGroup label={GERMAN}>
      {NAMES.filter(Boolean).map((name, index) => <SidebarItem key={name} icon={<Home />} isActive={index === 1} count={index % 2 ? HUGE : 0}>{name}</SidebarItem>)}
      <SidebarSection icon={<Settings />} label={LONG} defaultExpanded><SidebarItem icon={<FileText />} badge={FRENCH}>{EMAIL}</SidebarItem></SidebarSection>
    </SidebarGroup></SidebarContent>
    <SidebarFooter><SidebarAccount name={LONG} description={EMAIL} avatarSrc={BROKEN} menu={<Menu><MenuItem>{GERMAN}</MenuItem></Menu>} /></SidebarFooter>
  </Sidebar>
);
root.render(
  <KitProvider locale={rtl ? "ar-EG" : "en-GB"} motion={false}>
    {part === "frame" ? <SidebarProvider><div className="flex h-dvh"><AppFrame sidebar={nav}><header className="flex items-center gap-2 p-2"><SidebarTrigger /><ThreadHeader className="min-w-0 flex-1" title={LONG} description={EMAIL} /></header><Conversation width="wide" aria-label="Messages" footer={PARTS.composer!()}>{PARTS.chat!()}</Conversation></AppFrame></div></SidebarProvider>
      : <main className="min-h-screen bg-background p-4 text-foreground"><Boundary>{typeof show === "function" ? show() : null}</Boundary></main>}
  </KitProvider>,
);
