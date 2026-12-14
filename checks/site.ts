// The rules a site that uses the design system is checked against. Each takes the text of one file and returns its findings.
import { rawSteps } from "./spacing-roles.ts";

export type Finding = { line: number; rule: string; message: string };

// The palette families of the engine. Mirrored by the families palette() is called with in src/palette-sets.ts.
const FAMILIES = "primary|secondary|gray|surface|info|success|warn|error";
const STEP = `(?:${FAMILIES})-(?:[0-9A]\\d{1,3}|seed|base|sunken|raised|overlay)(?:-contrast|-raw)?`;

const lineOf = (text: string, index: number) =>
  text.slice(0, index).split("\n").length;

// Blanks line and block comments and keeps the line numbers. A // after a colon, a quote or an opening bracket is part of a URL.
const withoutComments = (text: string) =>
  text
    .replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, " "))
    .replace(
      /(^|[^:"'(])\/\/[^\n]*/g,
      (c, lead: string) => lead + " ".repeat(c.length - lead.length),
    );

/** Names of the custom properties a text declares, in a stylesheet or as the key of a style object, with the leading `--`. */
export const declaredNames = (text: string) =>
  new Set(
    [...withoutComments(text).matchAll(/(?<![\w-])(--[\w-]+)["']?\s*:/g)].map(
      (m) => m[1],
    ),
  );

/** A `var(--igd-*)` that neither the design system nor the site declares. A var() with a fallback is a hook a page may set, and is skipped. */
export const unknownTokens = (text: string, known: Set<string>): Finding[] =>
  [...withoutComments(text).matchAll(/var\(\s*(--igd-[\w-]+)\s*(?=\))/g)]
    .filter((m) => !known.has(m[1]) && !m[1].endsWith("-"))
    .map((m) => ({
      line: lineOf(text, m.index),
      rule: "unknown-token",
      message: `${m[1]} is not a design system token and this site does not declare it. Check the name in llms-full.txt.`,
    }));

/** A raw palette step read by site code. */
export const rawPaletteReads = (text: string): Finding[] =>
  [
    ...withoutComments(text).matchAll(
      new RegExp(`var\\(\\s*(--ig-${STEP})(?![\\w-])`, "g"),
    ),
  ].map((m) => ({
    line: lineOf(text, m.index),
    rule: "raw-palette",
    message: `${m[1]} is a raw palette step. Read a semantic token, such as --igd-color-foreground-default or --igd-color-border-default.`,
  }));

/** A palette step declared by site code, which replaces the design system's colour for every token built on it. */
export const paletteOverrides = (text: string): Finding[] =>
  [
    ...withoutComments(text).matchAll(
      new RegExp(`(?<![\\w-])(--ig-${STEP})["']?\\s*:`, "g"),
    ),
  ].map((m) => ({
    line: lineOf(text, m.index),
    rule: "palette-override",
    message: `${m[1]} is declared here. The palette belongs to the design system; change a seed there, or override a semantic token on a scope.`,
  }));

/** A raw spacing step used for padding, a margin or a gap. */
export const spacingRoles = (text: string, known: Set<string>): Finding[] =>
  rawSteps(withoutComments(text)).map((s) => ({
    line: lineOf(text, s.index),
    rule: "spacing-role",
    message: known.has(s.fixName)
      ? `${s.prop} uses ${s.value}; use ${s.fix}.`
      : `${s.prop} uses ${s.value}, and ${s.fixName} does not exist. Use a smaller step of that role.`,
  }));

// A property name, quoted or not, then a colon.
const DECLARATION_START = /^\s*["']?[\w-]+["']?\s*:/;

/** A colour typed in by hand, as the value of a property. Reported only in strict mode. */
export const colourLiterals = (text: string): Finding[] => {
  const clean = withoutComments(text);
  return [
    ...clean.matchAll(
      /(?<![\w&-])#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\b/g,
    ),
  ]
    .filter((m) => {
      const lineStart = clean.lastIndexOf("\n", m.index) + 1;
      const before = clean.slice(lineStart, m.index);
      const after = clean.slice(m.index + m[0].length).split("\n")[0];
      // The text since the last ; { or }: a declaration whose value starts on a later line.
      const declaration = clean.slice(0, m.index).split(/[;{}]/).at(-1) ?? "";
      // An id selector opens a block, and a fragment link has no property before it.
      return (
        (before.includes(":") || DECLARATION_START.test(declaration)) &&
        !/^[\w-]*\s*\{/.test(after)
      );
    })
    .map((m) => ({
      line: lineOf(text, m.index),
      rule: "colour-literal",
      message: `${m[0]} is typed in. Use a colour token.`,
    }));
};

// A number with the px unit, not part of a name, a hex colour or a file name such as icon-24px.png.
const PX_LENGTH = /(?<![\w#.-])(-?(?:\d+\.?\d*|\.\d+))px(?![\w-]|\.[a-z])/gi;
// A comment that keeps the px on the next line: px: and the reason, in CSS, script or markup.
const PX_REASON = /(?:\/\*|\/\/|<!--)\s*px:\s*(.*?)\s*(?:\*\/|-->)?\s*\}?\s*$/;
// A media or container condition, where em follows the reader's text size.
const MEDIA =
  /@media|@container|matchMedia|\(\s*(?:min|max)-(?:width|height)\s*:/;
// The Sass functions of igniteui-theming that turn px into rem or em.
const SASS_UNIT_CALL = /(?<![\w.$-])(?:rem|em|px)$/;

/** Blanks HTML comments and keeps the line numbers. */
const withoutMarkupComments = (text: string) =>
  text.replace(/<!--[\s\S]*?-->/g, (c) => c.replace(/[^\n]/g, " "));

/** Blanks everything of an MDX file but its `style` attributes and `<style>` blocks, and keeps the line numbers. */
const mdxStyles = (text: string) => {
  const keep = new Array<boolean>(text.length).fill(false);
  const mark = (start: number, end: number) => keep.fill(true, start, end);
  for (const m of text.matchAll(
    /<style\b[\s\S]*?<\/style>|style="[^"]*"|style='[^']*'/g,
  ))
    mark(m.index, m.index + m[0].length);
  for (const m of text.matchAll(/style=\{\{/g)) {
    let depth = 0;
    let i = m.index + "style=".length;
    for (; i < text.length; i++) {
      if (text[i] === "{") depth++;
      else if (text[i] === "}" && --depth === 0) break;
    }
    mark(m.index, i + 1);
  }
  return [...text].map((c, i) => (keep[i] || c === "\n" ? c : " ")).join("");
};

/** Whether `index` sits inside a call of rem(), em() or px(). */
const insideSassUnitCall = (text: string, index: number) => {
  let depth = 0;
  for (let i = index - 1; i >= 0 && text[i] !== ";" && text[i] !== "{"; i--) {
    if (text[i] === ")") depth++;
    else if (text[i] === "(" && depth-- === 0)
      return SASS_UNIT_CALL.test(text.slice(0, i));
  }
  return false;
};

const round = (n: number) => String(Number(n.toFixed(4)));

/**
 * A px length typed into a value. `file` is the path or name of the file the text comes from: in Sass, a px given to
 * rem(), em() or px() is left alone, and in MDX only `style` attributes and `<style>` blocks are read.
 */
export const pxLengths = (text: string, file = ""): Finding[] => {
  const sass = /\.(scss|sass)$/.test(file);
  let clean = withoutMarkupComments(withoutComments(text));
  if (file.endsWith(".mdx")) clean = mdxStyles(clean);
  const rawLines = text.split("\n");
  const findings: Finding[] = [];
  const emptyReasons = new Set<number>();
  for (const m of clean.matchAll(PX_LENGTH)) {
    if (sass && insideSassUnitCall(clean, m.index)) continue;
    const line = lineOf(clean, m.index);
    const reason = rawLines[line - 2]?.match(PX_REASON);
    if (reason?.[1]) continue;
    if (reason) {
      if (!emptyReasons.has(line - 1))
        findings.push({
          line: line - 1,
          rule: "px-unit",
          message:
            "This px: comment gives no reason. Say why the next line needs px, for example /* px: the sprite sheet is cut on a 24px grid */.",
        });
      emptyReasons.add(line - 1);
      continue;
    }
    const n = Number(m[1]);
    // The condition or declaration the number sits in: the line since its last { or }.
    const lineStart = clean.lastIndexOf("\n", m.index) + 1;
    const context = clean.slice(lineStart, m.index).split(/[{}]/).at(-1) ?? "";
    const fix =
      n === 0
        ? "0"
        : MEDIA.test(context)
          ? `${round(n / 16)}em`
          : `${round(n / 16)}rem`;
    findings.push({
      line,
      rule: "px-unit",
      message: `${m[0]} is typed in px. Write ${fix}, or keep it with a /* px: <reason> */ comment on the line above.`,
    });
  }
  return findings;
};

/** Which rules besides the default ones run on a file: `--strict`, `--px`, and the file the text comes from. */
export type CheckOptions = { strict?: boolean; px?: boolean; file?: string };

/** Every finding in one file. `known` holds the names the design system and the site declare. */
export const checkText = (
  text: string,
  known: Set<string>,
  { strict = false, px = false, file = "" }: CheckOptions = {},
): Finding[] =>
  [
    ...unknownTokens(text, known),
    ...rawPaletteReads(text),
    ...paletteOverrides(text),
    ...spacingRoles(text, known),
    ...(strict ? colourLiterals(text) : []),
    ...(px ? pxLengths(text, file) : []),
  ].sort((a, b) => a.line - b.line);
