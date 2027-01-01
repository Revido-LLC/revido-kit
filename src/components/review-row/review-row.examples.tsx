"use client";
import { defineExamples } from "../../lib/examples";
import { Button } from "../button/button";
import { Card } from "../card/card";
import { ReviewRow, ReviewValues } from "./review-row";
/** One tree that shows all of them. */
const REVIEW_ROW_SAMPLE = `<ReviewRow context="Update the address" summary={<ReviewSummaryButton>New office address</ReviewSummaryButton>}>
  <ReviewValues items={[{ label: "Street", value: "Station Road 12" }, { label: "City", value: "Utrecht" }]} />
</ReviewRow>`;

export const {meta, examples} = defineExamples({component:"ReviewRow",
  samples: {
    ReviewRow: REVIEW_ROW_SAMPLE,
    ReviewValues: REVIEW_ROW_SAMPLE,
    ReviewSummaryButton: REVIEW_ROW_SAMPLE,
  },
  subcomponents:["ReviewValues","ReviewSummaryButton"],category:"data-display",status:"beta",description:"Source, prepared content and explicit action aligned in a responsive review row.",whenToUse:["Review a prepared action alongside its source and values"],whenNotToUse:["A plain record list: use ListRowButton"],keyboard:["Tab follows context, summary and review controls in reading order"],tokens:["border-subtle","background","primary-subtle"],related:["MessagePreview","ListRowButton"],preview:()=> <ReviewRow framed context="Customer request" summary="Prepared reply" review={<Button>Send</Button>}/>},[
{name:"Wide and narrow",
description: "Shows wide and narrow with ReviewRow. Use it for review a prepared action alongside its source and values.",render:()=> <div className="flex flex-col gap-4"><ReviewRow framed context="Customer request" summary="Prepared reply, ready to review." review={<><ReviewValues items={[{label:"Service",value:"€ 208.00"},{label:"Total",value:"€ 208.00",emphasis:true}]}/><Button>Send reply</Button></>}/><div className="max-w-xs"><ReviewRow framed context="Customer request" summary="Prepared reply" review={<Button>Send reply</Button>}/></div></div>,code:'<ReviewRow framed context={source} summary={preparedContent} review={explicitAction} />'},
{name:"Rows in a list",
description: "Rows that share the frame of a Card have a line between them and no frame of their own.",render:()=> <Card padding="none"><ReviewRow selected context="Customer request" summary="Prepared reply" review={<Button>Send reply</Button>}/><ReviewRow context="Order change" summary="Prepared order" review={<Button>Confirm order</Button>}/></Card>,code:'<Card padding="none">\n  <ReviewRow selected context={request} summary={reply} review={sendReply} />\n  <ReviewRow context={change} summary={order} review={confirmOrder} />\n</Card>'}]);
