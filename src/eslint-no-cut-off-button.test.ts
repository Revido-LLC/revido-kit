import { RuleTester } from "eslint";
import { describe, it } from "vitest";
import noCutOffButton from "../eslint/no-cut-off-button.js";

RuleTester.describe = describe;
RuleTester.it = it;
RuleTester.itOnly = it.only;

const languageOptions = { ecmaVersion: "latest", sourceType: "module", parserOptions: { ecmaFeatures: { jsx: true } } } as const;
const kit = 'import { Button, Button as KitButton, Icon, ListRowButton } from "@revido/kit";\n';

new RuleTester({ languageOptions }).run("no-cut-off-button", noCutOffButton as never, {
  valid: [
    "<Button>Save</Button>",
    "<Button><Icon />Save<span className=\"flex\">⌘S</span></Button>",
    "<Button><div>Save</div></Button>",
    "<Button>{busy ? <p>Saving</p> : <p>Save</p>}</Button>",
    '<Button><span className="flex items-center gap-2"><div>One</div><div>Two</div></span></Button>',
    '<Button height="content"><p>Title</p><p>Detail</p></Button>',
    '<Button variant="link"><span className="flex flex-col"><b>Title</b><i>Detail</i></span></Button>',
    '<Button className="h-auto flex-col"><b>Title</b><i>Detail</i></Button>',
    '<Button className="h-16 flex-col"><b>Title</b><i>Detail</i></Button>',
    '<Button>Inbox<div className="absolute top-0 end-0">3</div><div className="absolute">!</div></Button>',
    '<Button><span className="flex flex-col">{name}</span></Button>',
    '<ListRowButton title={<span className="flex flex-col"><b>A</b><i>B</i></span>} />',
  ].map((code) => ({ code: kit + code })).concat([{ code: '<Button><p>Title</p><p>Detail</p><br /></Button>' }]),
  invalid: [
    '<Button><span className="flex min-w-0 flex-col"><b>Title</b><i>Detail</i></span></Button>',
    '<Button className="flex-col gap-1"><b>Title</b><i>Detail</i></Button>',
    "<Button>Title<br />Detail</Button>",
    '<Button><Icon /><span><span className="block">Title</span>{detail && <span className="block">Detail</span>}</span></Button>',
    "<KitButton><span><><p>Title</p><p>Detail</p></></span></KitButton>",
  ].map((code) => ({ code: kit + code, errors: [{ messageId: "cutOff" }] })),
});
