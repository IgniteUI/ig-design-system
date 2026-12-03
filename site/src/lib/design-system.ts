// The one door from the site to the package: its token data, its manifest and the facts the package's own generators share.

import dtcgJson from "@root/dist/infragistics.tokens.json";
import themeCss from "@root/dist/theme.css?raw";
import tokensJson from "@root/dist/tokens.json";
import cardCss from "@root/docs/examples/card.css?raw";
import cardHtml from "@root/docs/examples/card.html?raw";
import formCss from "@root/docs/examples/signup-form.css?raw";
import formHtml from "@root/docs/examples/signup-form.html?raw";
import manifest from "@root/package.json";
import readme from "@root/README.md?raw";
import type { Tokens } from "@root/src/types.ts";

export { CHECKS, NOT_CHECKED } from "@root/checks/rules.ts";
export {
  EMPHASIS,
  EXAMPLES,
  NEW_NAME_STEPS,
  NOT_USED,
  PARTS,
  PROPERTIES,
  STATES,
} from "@root/src/naming.ts";
export { RULES } from "@root/src/rules.ts";
export { SOURCE_LABEL } from "@root/src/source.ts";

export type { Token, Tokens, TypeStyle } from "@root/src/types.ts";
export {
  checkCommand,
  DIALS,
  installCommand,
  STYLESHEETS,
} from "@root/src/usage.ts";

/** Every token, as dist/tokens.json lists them. */
export const tokens = tokensJson as unknown as Tokens;

/** The declaration of a token in dist/theme.css, where the dials are read. */
export const themeDeclaration = (name: string) => {
  const line = themeCss
    .split("\n")
    .find((l) => l.trimStart().startsWith(`--igd-${name}:`));
  if (!line)
    throw new Error(
      `dist/theme.css declares no --igd-${name}. Pick a token theme.css declares.`,
    );
  return line.trim();
};

/** The example card of the package: its stylesheet and its page, as docs/examples holds them. */
export const CARD_CSS: string = cardCss;
export const CARD_HTML: string = cardHtml;

/** The example sign-up form of the package: its stylesheet and its page, as docs/examples holds them. */
export const FORM_CSS: string = formCss;
export const FORM_HTML: string = formHtml;

// Mirrored by the section test of signup-form.css in src/dist.test.ts of the package.
/** The sections of the form's stylesheet, in order. */
export const FORM_SECTIONS = [
  "Layout",
  "The field",
  "The button",
  "States",
] as const;

/** The name of the npm package. */
export const packageName: string = manifest.name;

/** The version of the npm package. */
export const packageVersion: string = manifest.version;

/** The URL of the repository, without the git+ prefix and the .git suffix. */
export const repository: string = manifest.repository.url
  .replace(/^git\+/, "")
  .replace(/\.git$/, "");

// Mirrors ENGINE and PUBLISHED in src/namespace.ts of the package.
const ENGINE = "ig";
const PUBLISHED = "igd";

/** The custom property of a token name: engine names keep theirs, the rest get the published prefix. */
export const cssVar = (name: string) =>
  name.startsWith(`${ENGINE}-`) ? `--${name}` : `--${PUBLISHED}-${name}`;

/** The prefix of a custom property, such as "--igd-", which a token name shows dimmed. */
export const prefixOf = (property: string) =>
  property.match(/^--igd?-/)?.[0] ?? "--";

/** The text of the README, for the tables the site reads from it. */
export const README: string = readme;

/** The import paths of the package, each with the file it points at, as package.json exports them. */
export const EXPORTS = Object.entries(manifest.exports).map(([path, file]) => ({
  path: `${manifest.name}${path.slice(1)}`,
  file: file.replace(/^\.\//, ""),
}));

/** The DTCG file: its token count, and the tokens the format cannot express, from its css-only extension. */
export const DTCG = (() => {
  let count = 0;
  const walk = (node: Record<string, unknown>) => {
    for (const [key, value] of Object.entries(node)) {
      if (key.startsWith("$") || !value || typeof value !== "object") continue;
      if ("$value" in value) count++;
      else walk(value as Record<string, unknown>);
    }
  };
  walk(dtcgJson as Record<string, unknown>);
  const cssOnly = Object.entries(
    dtcgJson.$extensions["com.infragistics.css-only"].tokens as Record<
      string,
      { value: string; reason: string }
    >,
  ).map(([name, t]) => ({ name, ...t }));
  return { count, cssOnly };
})();
