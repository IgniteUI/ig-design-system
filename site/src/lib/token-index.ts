// Every token a site may write, by family, as the Tokens pages show them, and the list the Tokens search runs on.
import { TOKEN_FAMILY_PAGES, type TokenFamilyId } from "@/data/navigation.ts";
import { cssVar, tokens } from "@/lib/design-system.ts";
import { href } from "@/lib/paths.ts";
import { isEngine } from "@/lib/tokens.ts";

/** The tokens of each family, with the value tokens.json gives and its use. */
export const MEMBERS: Record<
  TokenFamilyId,
  { name: string; value: string; usage: string }[]
> = {
  colour: tokens.color.tokens.filter((t) => !isEngine(t.name)),
  type: tokens.type.groups.flatMap((g) =>
    g.styles.map((s) => ({
      name: s.name,
      value: `.igd-${s.name}`,
      usage: s.usage,
    })),
  ),
  spacing: tokens.spacing.tokens.filter((t) => !isEngine(t.name)),
  radius: tokens.radius.tokens,
  shadow: tokens.shadow.tokens.filter((t) => !isEngine(t.name)),
  gradient: tokens.gradient.tokens,
  size: tokens.size.tokens,
  other: [
    ...tokens.opacity.tokens,
    ...tokens.weight.tokens,
    ...tokens.zIndex.tokens,
    ...tokens.breakpoint.tokens,
  ],
};

/** One search result per token: what it shows, the custom property whose value the page reads, and where it leads. */
export const SEARCH_ITEMS = TOKEN_FAMILY_PAGES.flatMap((f) =>
  MEMBERS[f.id].map((t) => ({
    ...t,
    label: f.id === "type" ? `.igd-${t.name}` : cssVar(t.name),
    property: f.id === "type" ? "" : cssVar(t.name),
    family: f.title,
    href: href(`tokens/${f.id}/#${t.name}`),
  })),
);
