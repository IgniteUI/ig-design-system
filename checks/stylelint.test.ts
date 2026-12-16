import stylelint from "stylelint";
import { describe, expect, it } from "vitest";

/** The rule and line of each problem stylelint reports, with the package config as a site extends it. */
const problems = async (code: string, file: string) => {
  const { results } = await stylelint.lint({
    code,
    codeFilename: file,
    config: { extends: ["ig-design-system/stylelint"] },
  });
  return results[0].warnings.map((w) => `${w.line} ${w.rule}`);
};

describe("the stylelint config", () => {
  it("reports a px length in CSS", async () => {
    expect(await problems(".a { padding: 24px; }", "a.css")).toEqual([
      "1 unit-disallowed-list",
    ]);
  });

  it("says what to write instead", async () => {
    const { results } = await stylelint.lint({
      code: ".a { padding: 24px; }",
      codeFilename: "a.css",
      config: { extends: ["ig-design-system/stylelint"] },
    });
    expect(results[0].warnings[0].text).toContain(
      "Write the size in rem (px / 16), or in em in a media query.",
    );
  });

  it("reports a px length in a media query", async () => {
    expect(
      await problems(
        "@media (min-width: 768px) { .a { color: red; } }",
        "a.css",
      ),
    ).toEqual(["1 unit-disallowed-list"]);
  });

  it("passes rem, em and a unitless zero", async () => {
    expect(
      await problems(
        ".a { padding: 1.5rem; letter-spacing: 0.02em; margin: 0; }",
        "a.css",
      ),
    ).toEqual([]);
  });

  it("keeps a px whose disable comment gives a reason", async () => {
    const code =
      "/* stylelint-disable-next-line unit-disallowed-list -- the sprite sheet is cut on a 24px grid */\n.a { background-position: -24px 0; }";
    expect(await problems(code, "a.css")).toEqual([]);
  });

  it("reports a disable comment that gives no reason", async () => {
    const code =
      "/* stylelint-disable-next-line unit-disallowed-list */\n.a { top: 3px; }";
    expect(await problems(code, "a.css")).toEqual([
      "1 --report-descriptionless-disables",
    ]);
  });

  it("reads the style blocks and style attributes of an Astro file", async () => {
    const code =
      '<div style="margin: 8px"></div>\n<style>\n  .a { gap: 6px; }\n</style>\n';
    expect(await problems(code, "a.astro")).toEqual([
      "1 unit-disallowed-list",
      "3 unit-disallowed-list",
    ]);
  });

  it("leaves a px given to the Sass rem() or em() of igniteui-theming alone", async () => {
    expect(
      await problems(
        ".a { padding: rem(24px); letter-spacing: em(0.5px, 14px); }",
        "a.scss",
      ),
    ).toEqual([]);
  });

  it("reports the Sass px(), which compiles to px", async () => {
    expect(await problems(".a { width: px(1.5rem); }", "a.scss")).toEqual([
      "1 function-disallowed-list",
    ]);
  });

  it("reports a px inside rem() in CSS, where rem() is the remainder function", async () => {
    expect(await problems(".a { width: rem(10px, 3px); }", "a.css")).toEqual([
      "1 unit-disallowed-list",
      "1 unit-disallowed-list",
    ]);
  });
});
