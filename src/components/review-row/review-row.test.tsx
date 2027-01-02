// @vitest-environment jsdom
import {cleanup,render,screen} from "@testing-library/react";
import {afterEach,expect,it} from "vitest";
import {ReviewRow,ReviewValues,ReviewSummaryButton} from "./review-row";
afterEach(cleanup);
it("retains source, prepared content, full values and action in semantic reading order",()=>{
 const {container}=render(<ReviewRow context={<button>Open source</button>} summary="Prepared reply" review={<><ReviewValues items={[{label:"A very long service name",value:"€ 2.906,00"},{label:"Total",value:"€ 2.906,00",emphasis:true}]}/><button>Send</button></>}/>);
 expect(screen.getByText("Prepared reply")).toBeVisible();expect(screen.getAllByText("€ 2.906,00")).toHaveLength(2);
 expect(screen.getAllByRole("button").map(e=>e.textContent)).toEqual(["Open source","Send"]);
 expect(container.querySelector('[data-slot="review-row-layout"]')).toHaveClass("@3xl/review-row:grid-cols-3");
 expect(container.querySelector('[data-slot="review-values"]')).not.toHaveClass("line-clamp-3");
});
it("marks only the selected row and never creates actions or interprets values",()=>{
 const {container}=render(<ReviewRow context="Source" selected review={<ReviewValues items={[{label:"Untrusted <script>",value:"Not a price"}]}/>}/>);
 expect(container.firstElementChild).toHaveAttribute("data-selected","true");expect(container.querySelector("script")).toBeNull();expect(screen.queryByRole("button")).toBeNull();
});

it("constrains long literal values so narrow review rows can wrap without losing text",()=>{
 const value="CHF 100.00 including the full service and an unusually long explanation";
 render(<ReviewValues items={[{label:"Service",value}]}/>);
 expect(screen.getByText(value)).toHaveClass("max-w-full","wrap-anywhere","min-w-0");
});

it("gives multiline summary actions a control-shaped accessible hit area",()=>{
 render(<ReviewSummaryButton aria-label="Edit prepared content">Full content</ReviewSummaryButton>);
 expect(screen.getByRole("button",{name:"Edit prepared content"})).toHaveClass("rounded-control","whitespace-normal");
});

it("draws the frame of a Card only when it stands on its own",()=>{
 const {container,rerender}=render(<ReviewRow context="Source"/>);
 expect(container.firstElementChild).toHaveClass("border-b");expect(container.firstElementChild).not.toHaveClass("rounded-card");
 rerender(<ReviewRow framed selected context="Source"/>);
 expect(container.firstElementChild).toHaveClass("rounded-card","border","shadow-card","bg-primary-subtle/30");expect(container.firstElementChild).not.toHaveClass("border-b");
});
