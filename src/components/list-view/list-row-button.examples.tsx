"use client";
import {defineExamples} from "../../lib/examples";
import {Card} from "../card/card";
import {ListRowButton,ListRows} from "./list-row-button";
/** One tree that shows all of them. */
const LIST_ROW_BUTTON_SAMPLE = `<ListRows>
  <ListRowButton title="Website redesign" description="Waiting for review" meta="Today" />
  <ListRowButton title="Price list" description="Updated by Alex" meta="Monday" />
</ListRows>`;

export const {meta,examples}=defineExamples({component:"ListRowButton",
  samples: {
    ListRowButton: LIST_ROW_BUTTON_SAMPLE,
    ListRows: LIST_ROW_BUTTON_SAMPLE,
  },
  category:"navigation",status:"beta",description:"A consistent list row opener with title, summary and metadata.",whenToUse:["Open a message, document, template or setting from a list"],whenNotToUse:["Tabular editing: use DataTable"],keyboard:["Tab focuses the opener", "Enter or Space opens the item"],tokens:["background-selected","foreground-secondary"],related:["Button","MessagePreview"],subcomponents:["ListRows"],preview:()=> <ListRowButton title="Customer enquiry" />,playground:()=> <ListRowButton title="Customer enquiry" description="Can you prepare an estimate?" meta="10:32" />},[{name:"Message and document",
description: "Shows message and document with ListRowButton. Use it to open a message, document, template or setting from a list.",render:()=> <div className="max-w-sm flex flex-col gap-1"><ListRowButton title="Customer enquiry" description="Can you prepare an estimate?" meta="10:32" selected unread /><ListRowButton title="Welcome reply" description="A team template ready to insert" /></div>,code:'<ListRowButton title="Customer enquiry" description={excerpt} meta={time} onPress={open} />'},{name:"List in a card",description:"ListRows owns the space around and between the rows, so a selected row never touches the line of the card.",render:()=> <Card className="w-full max-w-sm"><ListRows role="group" aria-label="Messages"><ListRowButton title="Customer enquiry" description="Can you prepare an estimate?" meta="10:32" selected /><ListRowButton title="Welcome reply" description="A team template ready to insert" /></ListRows></Card>,code:'<Card>\n  <ListRows role="group" aria-label="Messages">\n    <ListRowButton title="Customer enquiry" description={excerpt} meta={time} selected />\n    <ListRowButton title="Welcome reply" description="A team template" />\n  </ListRows>\n</Card>'}]);
