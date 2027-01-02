'use client';
import {
  AttachmentCard, AttachmentChip, Avatar, Badge, Button, Card, ChatBubble, ChatMessageActions, ChatReplyPreview, ChatThread, CitationMarker, ComposerSurface, ContextMeter, Conversation,
  ConversationRow, Dialog, DialogHeader, DialogTitle, Icon, LauncherButton, ListView, Message, MessagePreview, Prose, ThreadHeader, TypingIndicator, WorkSteps,
} from '@revido/kit';
import {ArrowUp, Ellipsis, Sparkles} from 'lucide-react';
import {Layer, LayerLabel, LayerRow, LayerRows} from './parts';
import {Scenery} from './scenery';
import type {Showcase} from './index';

const nothing = () => {};

export const showcase: Showcase = {
  'launcher-button': () => <LauncherButton className="w-full max-w-80" leading={<span className="flex size-full items-center justify-center rounded-pill bg-primary text-primary-foreground"><Icon as={Sparkles} size="sm" /></span>} title="Ask about a trail" description="Routes, huts and weather" shortcut="mod+j" />,
  conversation: () => <div className="flex h-112 w-full flex-col overflow-hidden rounded-card bg-background text-foreground shadow-popover"><Conversation width="full" density="compact" stickToBottom={false}>
    <Message from="user">Which trails are safe after last night’s snow?</Message>
    <Message from="assistant" author="Assistant">
      <WorkSteps state="finished" durationMs={4200} steps={[{label: 'Read 14 trail reports', status: 'done'}]} />
      <Prose density="compact"><p>Three of your five saved trails are open:</p><ul><li><strong>Ridge loop</strong>: clear up to 900 m</li><li><strong>Lake path</strong>: clear, a little ice near the pier</li><li><strong>Mill valley</strong>: clear</li></ul></Prose>
    </Message>
    <Message from="user">Send the group the Ridge loop for Saturday.</Message>
    <TypingIndicator />
  </Conversation></div>,
  'chat-thread': () => <div className="overflow-hidden rounded-card bg-background"><ChatThread messageIds={['1', '2', '3']}>
    <ChatBubble messageId="1" sender="Hanna Vos" direction="in" time="17:55" text="Is my bouquet on its way?" />
    <ChatBubble messageId="2" sender="You" direction="out" time="17:57" text="Yes, it arrives today before 19:00." status="read" />
    <ChatBubble messageId="3" sender="Hanna Vos" direction="in" time="17:58" text="Lovely, thank you." />
  </ChatThread></div>,
  'conversation-row': () => <Card><ListView aria-label="Conversations" divided>
    <ConversationRow id="1" textValue="Hanna Vos" leading={<Avatar size="xl" name="Hanna Vos" />} title="Hanna Vos" time="17:58" preview="Lovely, thank you." isUnread />
    <ConversationRow id="2" textValue="Port & Pine Hotel" leading={<Avatar size="xl" name="Port Pine" shape="company" />} title="Port & Pine Hotel" time="16:20" preview="Can we move the delivery to Friday?" labels={<Badge size="sm" tone="warning">Waiting</Badge>} />
    <ConversationRow id="3" textValue="Leo Brandt" leading={<Avatar size="xl" name="Leo Brandt" />} title="Leo Brandt" time="Yesterday" preview="The invoice is paid." />
  </ListView></Card>,
  message: () => <div className="flex flex-col gap-5"><Message from="user">How many orders are late?</Message><Message from="assistant" author="Assistant">Two: 48213 and 48220. Both wait for the courier.</Message></div>,
  'work-steps': () => <WorkSteps state="finished" defaultOpen steps={[{label: 'Read 10 projects', status: 'done'}, {label: 'Check invoices', status: 'done'}, {label: 'Draft a reply', status: 'done'}]} />,
  'typing-indicator': () => <TypingIndicator />,
  'composer-surface': () => <ComposerSurface elevation="raised" header={<span className="flex items-center gap-2 font-medium"><Icon as={Sparkles} tone="primary" />Reply ready</span>} footer={{right: <><Button variant="ghost">Edit</Button><Button>Send<Icon as={ArrowUp} /></Button></>}}>Your bouquet is ready. You can pick it up from 14:00.</ComposerSurface>,
  'message-preview': () => <MessagePreview heading="Not sent" text="Your bouquet arrives on Friday." actions={<Button size="sm">Send</Button>} />,
  'chat-message-actions': () => <div className="flex flex-col items-center gap-2"><div className="rounded-dialog bg-background-active px-4 py-2.5">See you tomorrow at nine.</div><div><Layer><div className="flex p-1"><ChatMessageActions onReact={nothing} onReply={nothing} items={[{id: 'copy', label: 'Copy', onPress: nothing}]} /></div></Layer></div></div>,
  'chat-reaction-picker': () => <div className="flex flex-col items-center gap-2"><Layer><div className="flex gap-1 p-1.5 text-xl">{['👍', '❤️', '😂', '🎉', '🙏', '👀'].map((emoji, index) => <span key={emoji} className={`flex size-9 items-center justify-center rounded-control ${index === 1 ? 'bg-background-selected' : ''}`}>{emoji}</span>)}</div></Layer></div>,
  'chat-reply-preview': () => <ChatReplyPreview sender="Hanna Vos" text="Is my bouquet on its way?" onCancel={nothing} />,
  'attachment-card': () => <AttachmentCard item={{id: 'map', name: 'route.pdf', type: 'application/pdf', size: 1228800}} />,
  'attachment-chip': () => <div className="flex flex-col gap-2"><AttachmentChip item={{id: 'a', name: 'price-list.pdf', type: 'application/pdf', size: 245760}} onRemove={nothing} /><AttachmentChip item={{id: 'b', name: 'flowers.png', type: 'image/png', size: 912000, status: 'uploading', progress: 62}} onRemove={nothing} /></div>,
  'file-preview': () => <div className="h-full w-full"><Scenery /></div>,
  'file-preview-dialog': () => <Dialog inline><DialogHeader><DialogTitle>ridge-loop.jpg</DialogTitle></DialogHeader><div className="h-44"><Scenery /></div></Dialog>,
  'attachment-preview': () => <Dialog inline aria-label="sunset-at-the-hut.jpg"><div className="h-44"><Scenery tone="dusk" /></div><div className="flex items-center justify-between gap-3 px-4 py-3"><span className="font-medium">sunset-at-the-hut.jpg</span><Button size="sm" variant="outline">Download</Button></div></Dialog>,
  'model-picker': () => <Layer><LayerRows><LayerLabel>Model</LayerLabel>
    <LayerRow label="Fast" description="Short questions" /><LayerRow label="Balanced" description="Most work" selectionMode="single" isSelected isActive /><LayerRow label="Deep" description="Long reports" />
  </LayerRows></Layer>,
  'thread-header': () => <ThreadHeader leading={<Avatar size="xl" name="Hanna Vos" />} title="Hanna Vos" labels={<Badge size="sm" tone="warning">Order 48213</Badge>} description="hanna@petalstem.example" actions={<Button variant="ghost" size="icon" aria-label="More"><Icon as={Ellipsis} /></Button>} />,
  'context-meter': () => <div className="flex flex-col gap-3"><ContextMeter value={12} label="21k left" accessibleLabel="Context used" tooltipText="3k used of 24k" /><ContextMeter value={80} label="5k left" accessibleLabel="Context used" tooltipText="19k used of 24k" /></div>,
  'citation-marker': () => <p className="text-base">The Ridge loop takes about five hours <CitationMarker number={1} title="Trail report" passage="Most groups need five hours." onOpen={nothing} /> in winter.</p>,
};
