// @vitest-environment jsdom
import {act,cleanup,fireEvent,render,screen} from "@testing-library/react";
import {afterEach,expect,it,vi} from "vitest";
import {ResponsivePanel} from "./responsive-panel";
afterEach(()=>{cleanup();vi.unstubAllGlobals();});
function phone(){vi.stubGlobal("matchMedia",()=>({matches:true,addEventListener:()=>{},removeEventListener:()=>{}}));}
it("delegates Escape dismissal and lets the consumer retain controlled content",()=>{phone();const dismiss=vi.fn();render(<ResponsivePanel label="Reply" onDismiss={dismiss}><button>Send</button></ResponsivePanel>);const dialog=screen.getByRole("dialog",{name:"Reply"});expect(dialog).toHaveAttribute("aria-modal","true");fireEvent.keyDown(screen.getByRole("button"),{key:"Escape"});expect(dismiss).toHaveBeenCalledOnce();expect(screen.getByRole("button")).toBeInTheDocument();});
it("leaves inactive and explicitly inline content nonmodal on a phone",()=>{phone();const {rerender}=render(<ResponsivePanel label="Reply" active={false}>Saved draft</ResponsivePanel>);expect(screen.queryByRole("dialog")).toBeNull();rerender(<ResponsivePanel label="Reply" modalBelow={false}>Saved draft</ResponsivePanel>);expect(screen.queryByRole("dialog")).toBeNull();});

it("moves focus on activation and restores it on close without dropping the draft",()=>{
 phone();
 const view=(active:boolean)=><><button>Open</button><ResponsivePanel label="Reply" active={active}><input aria-label="Draft" defaultValue="Keep this"/><button>Send</button></ResponsivePanel></>;
 const {rerender}=render(view(false)); const open=screen.getByText("Open");open.focus();
 rerender(view(true)); expect(screen.getByLabelText("Draft")).toHaveFocus();
 fireEvent.change(screen.getByLabelText("Draft"),{target:{value:"Human edit"}});
 rerender(view(false));expect(open).toHaveFocus();expect(screen.getByLabelText("Draft")).toHaveValue("Human edit");
});
it("enters modal focus when the viewport narrows and restores the opener when it widens",()=>{
 let matches=false;const listeners=new Set<()=>void>();vi.stubGlobal("matchMedia",()=>({get matches(){return matches;},addEventListener:(_event:string,fn:()=>void)=>listeners.add(fn),removeEventListener:(_event:string,fn:()=>void)=>listeners.delete(fn)}));
 render(<><button>Open</button><ResponsivePanel label="Reply"><input aria-label="Draft"/></ResponsivePanel></>);
 const open=screen.getByText("Open");open.focus();
 act(()=>{matches=true;listeners.forEach(fn=>fn());});expect(screen.getByLabelText("Draft")).toHaveFocus();
 act(()=>{matches=false;listeners.forEach(fn=>fn());});expect(open).toHaveFocus();
});

it("restores the opener after a modal scope is unmounted",async()=>{
 phone();const {rerender}=render(<button>Open</button>);const open=screen.getByText("Open");open.focus();
 rerender(<><button>Open</button><ResponsivePanel label="Reply"><input aria-label="Draft"/></ResponsivePanel></>);expect(screen.getByLabelText("Draft")).toHaveFocus();
 await act(async()=>{rerender(<button>Open</button>);});expect(open).toHaveFocus();
});

it("remembers the opener before a newly mounted child autofocuses",async()=>{
 phone();const {rerender}=render(<button>Open</button>);const open=screen.getByText("Open");open.focus();
 rerender(<><button>Open</button><ResponsivePanel label="Reply"><input autoFocus aria-label="Draft"/></ResponsivePanel></>);expect(screen.getByLabelText("Draft")).toHaveFocus();
 await act(async()=>{rerender(<button>Open</button>);});expect(open).toHaveFocus();
});
