// The rules of the check command. Its help, llms.txt, the site and the README table read this list.

/** A rule the check command reports: its id, what it reports and the option that turns it on, or null when it is always on. */
export const CHECKS = [
  {
    id: "unknown-token",
    reports:
      "a var(--igd-*) that neither the design system nor the site declares",
    flag: null,
  },
  {
    id: "raw-palette",
    reports: "a palette step that site code reads, such as var(--ig-gray-700)",
    flag: null,
  },
  {
    id: "palette-override",
    reports: "a palette step that site code declares, such as --ig-primary-500",
    flag: null,
  },
  {
    id: "spacing-role",
    reports:
      "a raw spacing step on padding, a margin or a gap, where a spacing role belongs",
    flag: null,
  },
  {
    id: "colour-literal",
    reports: "a hex colour typed in by hand",
    flag: "--strict",
  },
  {
    id: "px-unit",
    reports:
      "a px length typed into a value, unless a px: comment on the line above says why",
    flag: "--px",
  },
] as const satisfies readonly {
  id: string;
  reports: string;
  flag: "--strict" | "--px" | null;
}[];

export type CheckId = (typeof CHECKS)[number]["id"];

/** The files the check command reads, by extension. */
export const SOURCES =
  /\.(css|scss|sass|astro|jsx|tsx|ts|js|mjs|html|vue|svelte|mdx)$/;

/**
 * What the check command does not report, in plain words, each with a line it passes. llms.txt, the README and the site print `text`.
 * `file` is the kind of file the example sits in.
 */
export const NOT_CHECKED: readonly {
  text: string;
  example: string;
  file: "css" | "scss" | "html" | "md" | "mdx";
}[] = [
  {
    text: "a `var()` with a fallback, which it reads as a hook a page may set; a typo in its name goes unreported",
    example: ".a { color: var(--igd-color-txt-body, inherit); }",
    file: "css",
  },
  {
    text: "a spacing role in the wrong property, such as a gap role on padding",
    example: ".a { padding: var(--igd-space-gap-md); }",
    file: "css",
  },
  {
    text: "a design-system token set on an element",
    example: ".a { --igd-space-md: 0.5rem; }",
    file: "css",
  },
  {
    text: "a raw spacing step inside an HTML `style` attribute",
    example: '<div style="padding: var(--igd-space-sm)"></div>',
    file: "html",
  },
  {
    text: "widths, heights and offsets, which are typed by hand",
    example: ".a { max-width: var(--igd-space-6xl); }",
    file: "css",
  },
  {
    text: "a px length given to the Sass `rem()`, `em()` or `px()` of igniteui-theming, which compile to rem or em",
    example: ".a { padding: rem(24px); letter-spacing: em(0.5px, 14px); }",
    file: "scss",
  },
  {
    text: "a px length in the prose of an MDX file; only its `style` attributes and `<style>` blocks are read",
    example: "The banner is 87px tall.",
    file: "mdx",
  },
  {
    text: "Markdown files",
    example: "`padding: var(--ig-gray-700)`",
    file: "md",
  },
];
