import { expect, it } from "vitest";
import { withSteps } from "./exact-size";

/** As if every class was reported. */
const all = (text: string) => withSteps(text, [...text.matchAll(/(?<=^|[\s"'`])[^\s"'`]/g)].map(({ index }) => index)).text;

it.each([
  ['"w-[320px]"', '"w-80"'],
  ['"flex md:max-w-[640px] gap-[6px]"', '"flex md:max-w-160 gap-1.5"'],
  ['"-top-[4px] !h-[10px] w-[40px]!"', '"-top-1 !h-2.5 w-10!"'],
  ["`p-[0px] ${x}`", "`p-0 ${x}`"],
])("writes %s as %s", (from, to) => expect(all(from)).toBe(to));

it.each(['"w-[13px]"', '"text-[14px]"', '"rounded-[8px]"', '"w-[20rem]"', '"w-[calc(100%-8px)]"', '"grid-cols-[320px_1fr]"', "`w-[320px]${x}`", '"shadow-[8px]"', '"m-[8px]"'])("leaves %s", (text) => expect(all(text)).toBe(text));

it("changes only the reported places", () => {
  expect(withSteps('"w-[8px] h-[8px]"', [1])).toEqual({ text: '"w-2 h-[8px]"', count: 1 });
});
