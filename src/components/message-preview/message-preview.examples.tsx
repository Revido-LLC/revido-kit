"use client";
import { defineExamples } from "../../lib/examples";
import { Button } from "../button/button";
import { MessagePreview } from "./message-preview";
export const { meta, examples } = defineExamples({ component: "MessagePreview",
  samples: {
    MessagePreview: `<MessagePreview heading="Alex" text="Can we meet on Monday?" supporting="10:24" onOpen={() => toast("Message opened")} />`,
  },
  category: "data-display", status: "beta", description: "A prepared message with editable prose and always-visible supporting content.", whenToUse: ["Review a prepared reply before an explicit action"], whenNotToUse: ["Sent chat messages: use ChatBubble"], keyboard: ["Tab reaches the message and its separate actions", "Enter or Space opens the message"], tokens: ["primary-subtle", "success-subtle", "radius-dialog"], related: ["ChatBubble", "Notice"], preview:()=> <MessagePreview text="Prepared reply" />,playground: () => <MessagePreview text="Thanks for your request." onOpen={() => {}} openLabel="Edit reply" /> }, [
{name:"Compact and comfortable",
description: "Shows compact and comfortable with MessagePreview. Use it for review a prepared reply before an explicit action.", render:()=><div className="grid max-w-lg gap-4"><MessagePreview density="compact" text="Here is the requested estimate. Please review the service details." supporting="Service: € 208.00" onOpen={()=>{}} openLabel="Edit reply" actions={<Button size="sm">Send</Button>} /><MessagePreview tone="success" heading="Reply ready · not sent" text="Thanks for your request. Here is the full reply." actions={<Button size="sm">Send</Button>} /></div>, code:'<MessagePreview text="Prepared reply" supporting="Service: € 208.00" onOpen={open} openLabel="Edit reply" actions={<Button onPress={send}>Send</Button>} />'},
{name:"Pending and failure",
description: "Shows pending and failure with MessagePreview. Use it for review a prepared reply before an explicit action.", render:()=><MessagePreview text="" heading={<span role="status">Writing…</span>} notice={<span role="alert">Could not prepare a reply. Try again.</span>} />,code:'<MessagePreview text="" heading={<span role="status">Writing…</span>} />'}]);
