# Changelog

Every release of `ig-design-system`. A version is a GitHub Release with the tag `X.Y.Z`; the release workflow publishes it to npm.

A token value that changes, a token that is renamed or removed, and a file that leaves `dist/` are breaking and take a major version.

## 1.5.0

- `check --px` reports a px length typed into a value and gives its rem value, or its em value in a media or container condition. A px stays when the line above it carries a `/* px: <reason> */` comment (`//` and `<!-- -->` work too). `--px=astro,css` limits the rule to those file types; the other rules still read every file. The reusable workflow takes a `px` input. Before, nothing reported px, so text and spacing typed in px ignored the reader's browser font size ([#83](https://github.com/IgniteUI/ig-design-system/issues/83)).
- A new rule, "Size in rem, never in px.", in `llms.txt` and the Guide.

## 1.4.0

- `tile-9` and `tile-10`: two more tile fills, a dark violet (`ig-secondary-700`) and a light violet (`ig-secondary-400`). A dot that sits beside the framework marks can now be violet without matching Blazor or the AI accent. Before, the only violet was `color-accent-ai`.
- Status borders: `color-border-info`, `color-border-success`, `color-border-warning` and `color-border-error`, the edge of a box on the matching `color-background-*` fill, such as a callout. Each follows its status colour, like `color-border-action` follows the action fill. Before, a site had `color-border-action` and `color-border-default` only, so a warning box lost its amber edge.

## 1.3.0

- Framework accents: `fw-<framework>-accent` for Angular, React, Web Components, Blazor, Windows Forms and WPF, each framework's own brand colour for a dot or a small mark beside its name, such as a post's category. Fixed hex values like the framework pill colours. Before, a site typed them.
- `logo-foreground`: the wordmark of an inline SVG logo, `#27265f`, the ink of the logo files, and `ig-gray-900` in the dark variant. Before, `igniteui-astro-components` typed it.
- `table-header-background`: the header row of a content table, `ig-gray-100`, darker than the even rows on `color-background-subtle`. Before, a site had one neutral fill for both, or typed a second.
- `tooltip-background` and `tooltip-foreground`: a light tooltip with dark text, the same in both variants, 11.07:1. Before, `igniteui-astro-components` typed `#d2dbe8` and `#112031`.
- Code block colours: `code-block-border`, `code-block-copy-foreground`, `code-block-copy-foreground-hover` and `code-block-copy-background-hover`, for a code block that is dark in both variants. Before, `igniteui-astro-components` typed them ([#79](https://github.com/IgniteUI/ig-design-system/issues/79)).

## 1.2.0

- A `code` type role: `--igd-type-code-*` and `.igd-type-code`, for inline code and code blocks. It is 14px with a 24px line height, weight 400, in `font-mono`, in both type sets. Before, each site gave code its own size ([#78](https://github.com/IgniteUI/ig-design-system/issues/78)).
- `docs/examples/signup-form.html` and `signup-form.css`: a sign-up form written to the rules, with its hover, focus, invalid and disabled states. A form narrower than 24rem stacks, with the button under the help line. The Guide's Build a component page builds it step by step. Before, the page showed the card only.
- `docs/ADOPTING.md` names the colour families `color-foreground-*` and `color-background-*`. Before, it named `color-text-*` and `color-surface-*`, which no token has had since 1.0.0.

## 1.1.0

- Framework pill colours. The framework picker reads `fw-<framework>-background` and `fw-<framework>-border` for Angular, React, Web Components, Blazor, Windows Forms and WPF (`angular`, `react`, `webcomponents`, `blazor`, `winforms`, `wpf`). The framework links row reads `fw-link-<framework>-background` for the first four, and `fw-link-border`. They are fixed hex values from the marketing site's design, not engine steps, so they match [www.infragistics.com](https://www.infragistics.com) exactly and a rebrand of ours never moves them. In the dark variant they read `ig-surface-raised` and `ig-gray-200`. Before, a framework pill used `color-background-card` and `color-border-default`.
- A token's source can be `brand`: a fixed colour of another company's brand. The Tokens pages and `llms-full.txt` label it.
- The migration map points the prototype `fw-*-bg` names at the new tokens.

## 1.0.1

- Published from GitHub Actions through npm Trusted Publishing, with no npm token. The package contents are the same as 1.0.0.

## 1.0.0

The first version.

- `dist/tokens.css` and `dist/theme.css`: the engine palette under `--ig-*` and every design system token under `--igd-*`: colour, feedback, badges, spacing, radius, size, shadow, type roles, motion, breakpoints and layers, in one theme with a light and a dark variant.
- `dist/base.css`: optional element styles.
- `dist/fonts.css` and `dist/fonts/`: optional. Plus Jakarta Sans, DM Sans and JetBrains Mono, each with its SIL Open Font License.
- `dist/tokens.json` and `dist/infragistics.tokens.json`: the tokens as data, the second in the Design Tokens Community Group format.
- Two type sets: the default, with the sizes [www.infragistics.com](https://www.infragistics.com) ships, and `docs`, selected with `data-igd-type="docs"`.
- Colour names that read as a sentence: `color-{property}-{job}-{emphasis}-{state}`, the property being `foreground`, `background`, `border`, `focus` or `accent`, from the words in `src/naming.ts`.
- Feedback colours for error, success, warning and info: `color-foreground-{kind}`, `color-foreground-{kind}-inverse` for dark areas and `color-background-{kind}`.
- The `ig-design-system check` command and the reusable workflow `.github/workflows/check-site.yml`, which check a site's source: no unknown token, no raw palette step read or declared, spacing roles for padding, margins and gaps. `--help`, `llms.txt`, the README and the documentation site list what it reports and what it does not.
- `docs/examples/card.html` and `docs/examples/card.css`: a component written to the rules, which `llms.txt` and the documentation site print.
- `llms.txt` and `llms-full.txt`, generated on every build, for AI agents working with the tokens, importable as `ig-design-system/llms.txt` and `ig-design-system/llms-full.txt`. `ig-design-system/package.json` is exported too.
- Node.js 22 or newer for the `ig-design-system` command.
- The dials `--ig-size`, `--ig-spacing`, `--ig-radius-factor` and `--ig-elevation-factor` take effect on the root and on a `data-ig-scope` element. A component marks its root with `data-ig-scope`.
- The package has no dependencies. It is built with `igniteui-theming` 30.3.
