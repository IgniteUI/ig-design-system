// Shared stylelint config: sizes in rem or em, never in px.
// Usage, in a site's stylelint.config.mjs: export default { extends: ["ig-design-system/stylelint"] };

const message =
  "Write the size in rem (px / 16), or in em in a media query. Keep a px only with a reason: /* stylelint-disable-next-line unit-disallowed-list -- <reason> */.";

/** @type {import("stylelint").Config} */
export default {
  // A disable comment names its reason after --.
  reportDescriptionlessDisables: true,
  rules: {
    "unit-disallowed-list": ["px", { message }],
  },
  overrides: [
    {
      files: ["**/*.astro", "**/*.html", "**/*.vue", "**/*.svelte"],
      customSyntax: "postcss-html",
    },
    {
      files: ["**/*.scss"],
      customSyntax: "postcss-scss",
      rules: {
        // The rem() and em() of igniteui-theming take px and compile to rem or em.
        "unit-disallowed-list": ["px", { message, ignoreFunctions: ["rem", "em"] }],
        // The px() of igniteui-theming compiles to px.
        "function-disallowed-list": [
          ["px"],
          { message: "px() compiles to px. Write the size in rem or em." },
        ],
      },
    },
  ],
};
