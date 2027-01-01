"use client";
import { defineExamples } from "../../lib/examples";
import { CommandTrigger } from "./command-trigger";
export const {meta,examples}=defineExamples({component:"CommandTrigger",
  samples: {
    CommandTrigger: `<CommandTrigger label="Search" shortcut="⌘ K" onPress={() => toast("Search opened")} />`,
  },
  category:"navigation",status:"beta",description:"A visible, accessible front door to a command palette.",whenToUse:["Global navigation or command search"],whenNotToUse:["Filtering a table in place: use SearchField"],keyboard:["Enter or Space opens the palette", "Typing can open with an initial query"],tokens:["background-raised","border-strong"],related:["Command","SearchField"],preview:()=> <CommandTrigger label="Search" />,playground:()=> <CommandTrigger label="Search and commands" shortcut="⌘ K" />},[{name:"Shell search",
description: "Shows shell search with CommandTrigger. Use it for global navigation or command search.",render:()=> <div className="max-w-lg"><CommandTrigger label="Search and commands" shortcut="⌘ K" onPress={()=>{}} /></div>,code:'<CommandTrigger label="Search and commands" shortcut="⌘ K" onPress={open} onSearchText={openWithText} />'}]);
