import { describe, expect, it } from "vitest";
import { cssSection, elementById } from "./example.ts";

const CSS =
  "/* A file. */\n\n/* One */\n.a { color: red; }\n\n/* Two */\n/* A note. */\n.b { color: blue; }\n";
const TITLES = ["One", "Two"];

describe("cssSection", () => {
  it("returns the rules under a title, up to the next title", () => {
    expect(cssSection(CSS, "One", TITLES)).toBe(".a { color: red; }");
  });

  it("keeps a comment that is not a title inside its section", () => {
    expect(cssSection(CSS, "Two", TITLES)).toBe(
      "/* A note. */\n.b { color: blue; }",
    );
  });

  it("names the missing title in its error", () => {
    expect(() => cssSection(CSS, "Three", TITLES)).toThrow(
      'no "/* Three */" line',
    );
  });
});

describe("elementById", () => {
  const HTML =
    '<body>\n<!-- The root. -->\n<form id="a">\n  <p>A</p>\n</form>\n<form id="b"></form>\n</body>';

  it("returns the element with its comment line", () => {
    expect(elementById(HTML, "form", "a")).toBe(
      '<!-- The root. -->\n<form id="a">\n  <p>A</p>\n</form>',
    );
  });

  it("returns an element with no comment line", () => {
    expect(elementById(HTML, "form", "b")).toBe('<form id="b"></form>');
  });

  it("names the missing element in its error", () => {
    expect(() => elementById(HTML, "form", "c")).toThrow('no <form id="c">');
  });
});
