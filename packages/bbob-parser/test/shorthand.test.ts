import { getUniqAttr } from "@bbob/plugin-helper";
import { parse } from "../src";

test("distinguishes identical attribute maps without adding private keys", () => {
  const [named] = parse("[url x=x]T[/url]");
  const [shorthand] = parse("[url=x]T[/url]");

  expect(Reflect.ownKeys(named.attrs)).toEqual(["x"]);
  expect(named.attrs).toStrictEqual(shorthand.attrs);
  expect(getUniqAttr(named.attrs)).toBeNull();
  expect(getUniqAttr(shorthand.attrs)).toBe("x");
  expect(named.toTagStart()).toBe("[url x=\"x\"]");
  expect(shorthand.toTagStart()).toBe("[url=\"x\"]");
});
