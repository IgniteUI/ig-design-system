// Rules the built files in dist/ must hold. They read the files a site loads, not the generator.
import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { definedVars, undefinedVars } from "../checks/check-vars.ts";
import { DARK_STEP, SPACE, SPACE_ROLES, TYPE, TYPE_SETS } from "./spec.ts";

const read = (f: string) => fs.readFileSync(`dist/${f}`, "utf8");
const tokens = read("tokens.css");
const theme = read("theme.css");
const base = read("base.css");
const fonts = read("fonts.css");
const defined = definedVars(tokens + theme);
const roles = TYPE.map((row) => row.name);

describe("dist/tokens.css", () => {
  it("holds custom properties only, with no @font-face", () => {
    expect(tokens).not.toContain("@font-face");
  });

  it("publishes every design system token as --igd-* and every engine name as --ig-*", () => {
    const names = [...tokens.matchAll(/^\s*(--[\w-]+)\s*:/gm)].map((m) => m[1]);
    expect(names.filter((n) => !/^--(igd|ig)-/.test(n))).toEqual([]);
  });

  it("declares each spacing step and each spacing role", () => {
    for (const step of Object.keys(SPACE))
      expect(defined, step).toContain(`igd-space-${step}`);
    for (const [role, [, sizes]] of Object.entries(SPACE_ROLES))
      for (const size of sizes)
        expect(defined, `${role}-${size}`).toContain(
          `igd-space-${role}-${size}`,
        );
  });
});

describe("dist/theme.css", () => {
  it("declares a .igd-type-{role} class for each of the 16 type roles", () => {
    expect(roles).toHaveLength(16);
    for (const role of roles)
      expect(theme, role).toMatch(new RegExp(`\\.igd-type-${role}\\s*[{,]`));
  });

  it("declares the six properties of each type role", () => {
    for (const role of roles)
      for (const prop of [
        "font-family",
        "font-size",
        "font-weight",
        "line-height",
        "letter-spacing",
        "text-transform",
      ])
        expect(defined, `${role} ${prop}`).toContain(
          `igd-type-${role}-${prop}`,
        );
  });

  it("gives each type set a selector on data-igd-type", () => {
    for (const set of Object.keys(TYPE_SETS))
      expect(theme).toContain(`[data-igd-type="${set}"]`);
  });

  it("switches the dark theme with --igd-theme-dark and color-scheme", () => {
    const dark = theme.match(/\[data-theme="dark"\]\s*\{([^}]*)\}/)?.[1] ?? "";
    expect(dark).toContain("--igd-theme-dark: 1");
    expect(dark).toContain("color-scheme: dark");
    expect(dark).toMatch(/--ig-gray-900:/);
    expect(dark).toMatch(/--ig-surface-base:/);
  });

  it("declares each dark step under the dark theme only, so a scope inherits the value of its theme", () => {
    const dark = theme.match(/\[data-theme="dark"\]\s*\{([^}]*)\}/)?.[1] ?? "";
    for (const name of Object.keys(DARK_STEP)) {
      expect(dark, name).toContain(`--igd-${name}:`);
      expect(theme.split(`--igd-${name}:`), name).toHaveLength(2);
    }
  });

  it("reads only custom properties that are declared", () => {
    expect(undefinedVars(theme, defined)).toEqual([]);
  });

  it("sets no element style: no rule for body, a heading or a link", () => {
    expect(theme).not.toMatch(/(^|[},\s])(body|h[1-6]|a)\s*[{,]/m);
  });
});

describe("dist/base.css", () => {
  it("reads only custom properties the two stylesheets declare", () => {
    expect(undefinedVars(base, defined)).toEqual([]);
  });

  it("reads no unprefixed name", () => {
    const read_ = [...base.matchAll(/var\(--([\w-]+)/g)].map((m) => m[1]);
    expect(read_.filter((n) => !/^(igd|ig)-/.test(n))).toEqual([]);
  });

  it("colours a link with color-foreground-link, the same steps as the action text colour, which is safe as text in both themes", () => {
    expect(base).toMatch(
      /\ba\s*\{[^}]*color:\s*var\(--igd-color-foreground-link\)/,
    );
    const all = JSON.parse(fs.readFileSync("dist/tokens.json", "utf8")).color
      .tokens as { name: string; value: string }[];
    const value = (n: string) => all.find((t) => t.name === n)?.value;
    expect(value("color-foreground-link")).toBe(
      value("color-foreground-action"),
    );
    expect(base).not.toMatch(
      /\ba\s*\{[^}]*color:\s*var\(--igd-color-background-action\)/,
    );
  });
});

describe("the focus ring of dist/base.css", () => {
  const ring =
    base.match(
      /([^{}]+)\{[^}]*outline:\s*var\(--igd-focus-ring-width\)/,
    )?.[1] ?? "";
  const onDark =
    base.match(
      /([^{}]+)\{[^}]*outline-color:\s*var\(--igd-color-focus-ring-inverse\)/,
    )?.[1] ?? "";

  it.each([
    "a",
    "button",
    "summary",
    "[tabindex]",
    "input",
    "select",
    "textarea",
  ])("is drawn on a focused %s", (control) => {
    expect(ring.split(",").map((s) => s.trim())).toContain(
      `${control}:focus-visible`,
    );
  });

  it.each(["a", "button", "summary", "[tabindex]"])(
    "takes the inverse colour on a focused %s inside data-on-dark",
    (control) => {
      expect(onDark.split(",").map((s) => s.trim())).toContain(
        `[data-on-dark] ${control}:focus-visible`,
      );
    },
  );
});

describe("the token inventory", () => {
  it("lists every --igd-* property the stylesheets declare in llms-full.txt", () => {
    const full = fs.readFileSync("llms-full.txt", "utf8");
    const missing = [...defined].filter(
      (n) =>
        n.startsWith("igd-") &&
        !n.startsWith("igd-type-") &&
        !full.includes(`\`--${n}\``),
    );
    expect(missing).toEqual([]);
  });
});

describe("docs/examples/card.html and card.css", () => {
  const card = fs.readFileSync("docs/examples/card.html", "utf8");
  const cardCss = fs.readFileSync("docs/examples/card.css", "utf8");

  it("marks the root element of each card with data-ig-scope", () => {
    const roots = card.match(/<article [^>]*>/g) ?? [];
    expect(roots).toHaveLength(2);
    for (const root of roots) expect(root).toContain("data-ig-scope");
  });

  it("uses only type classes theme.css declares", () => {
    const classes = [...card.matchAll(/\bigd-type-[\w-]+/g)].map((m) => m[0]);
    expect(classes.length).toBeGreaterThan(0);
    for (const c of classes)
      expect(theme, c).toMatch(new RegExp(`\\.${c}\\s*[{,]`));
  });

  it("loads card.css", () => {
    expect(card).toContain('<link rel="stylesheet" href="card.css">');
  });

  it("reads only custom properties the stylesheets declare", () => {
    expect(undefinedVars(card, defined)).toEqual([]);
    expect(undefinedVars(cardCss, defined)).toEqual([]);
  });

  it("is quoted whole in llms.txt", () => {
    const llms = fs.readFileSync("llms.txt", "utf8");
    expect(llms).toContain(card.trim());
    expect(llms).toContain(cardCss.trim());
  });
});

describe("docs/examples/signup-form.html and signup-form.css", () => {
  const form = fs.readFileSync("docs/examples/signup-form.html", "utf8");
  const formCss = fs.readFileSync("docs/examples/signup-form.css", "utf8");

  it("marks the root element of each form with data-ig-scope", () => {
    const roots = form.match(/<form [^>]*>/g) ?? [];
    expect(roots).toHaveLength(3);
    for (const root of roots) expect(root).toContain("data-ig-scope");
  });

  it("uses only type classes theme.css declares", () => {
    const classes = [...form.matchAll(/\bigd-type-[\w-]+/g)].map((m) => m[0]);
    expect(classes.length).toBeGreaterThan(0);
    for (const c of classes)
      expect(theme, c).toMatch(new RegExp(`\\.${c}\\s*[{,]`));
  });

  it("loads signup-form.css", () => {
    expect(form).toContain('<link rel="stylesheet" href="signup-form.css">');
  });

  it("reads only custom properties the stylesheets declare", () => {
    expect(undefinedVars(form, defined)).toEqual([]);
    expect(undefinedVars(formCss, defined)).toEqual([]);
  });

  // Mirrored by FORM_SECTIONS in site/src/lib/design-system.ts.
  it("splits its stylesheet into the four sections the guide prints", () => {
    for (const title of ["Layout", "The field", "The button", "States"])
      expect(formCss).toContain(`\n/* ${title} */\n`);
  });
});

describe("dist/fonts.css", () => {
  it("points every @font-face at a file that ships in dist/fonts", () => {
    const urls = [...fonts.matchAll(/url\('([^']+)'\)/g)].map((m) => m[1]);
    expect(urls).toHaveLength(3);
    for (const url of urls)
      expect(fs.existsSync(`dist/${url}`), url).toBe(true);
  });
});
