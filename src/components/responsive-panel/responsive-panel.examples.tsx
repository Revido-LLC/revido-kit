"use client";
import {defineExamples} from "../../lib/examples";
import {ResponsivePanel} from "./responsive-panel";
import {Button} from "../button/button";
export const {meta,examples}=defineExamples({component:"ResponsivePanel",
  samples: {
    ResponsivePanel: `const [active, setActive] = useState(true);

<ResponsivePanel label="Details" active={active} onDismiss={() => setActive(false)}>
  <DescriptionList items={[{ term: "Status", details: "Paid" }]} />
</ResponsivePanel>`,
  },
  category:"layout",status:"beta",description:"An inline detail or composer panel that becomes a focus-contained phone dialog.",whenToUse:["Keep the same editor or detail content on desktop and phone"],whenNotToUse:["Always-modal forms: use Sheet or Dialog"],keyboard:["Tab stays within an active phone panel", "Escape invokes the consumer's dismissal policy", "Closing restores focus"],tokens:["background","z-modal"],related:["Sheet","ChatComposerShell"],preview:()=> <ResponsivePanel label="Details" active={false}>Panel content</ResponsivePanel>,playground:()=> <ResponsivePanel label="Details" active={false}>Panel content</ResponsivePanel>},[{name:"Inline content",
description: "Shows inline content with ResponsivePanel. Use it to keep the same editor or detail content on desktop and phone.",render:()=> <ResponsivePanel label="Message editor" active={false}><p>Controlled content remains mounted.</p><Button>Save</Button></ResponsivePanel>,code:'<ResponsivePanel label="Message editor" active={open} onDismiss={close}>…</ResponsivePanel>'}]);
