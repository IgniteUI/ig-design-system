import { describe, expect, it } from "vitest";
import tokens from "../../../dist/tokens.json" with { type: "json" };
import {
  engineOf,
  groupColours,
  isEngine,
  jobOf,
  jobsOf,
  pick,
  previewOf,
  rampOf,
  readersOf,
} from "./tokens.ts";

const t = (name: string) => ({ name, value: "#000000", usage: "" });

describe("groupColours", () => {
  const { raw, semantic, component } = groupColours([
    t("ig-primary-500"),
    t("ig-gray-900"),
    t("color-background-action"),
    t("color-foreground-faint"),
    t("color-background-scrim"),
    t("color-unknown-thing"),
    t("footer-link-foreground"),
  ]);

  it("puts an engine name in its family", () => {
    expect(Object.keys(raw)).toEqual(["primary", "gray"]);
  });

  it("groups a semantic colour by the property word after color-", () => {
    expect(semantic.background.map((x) => x.name)).toEqual([
      "color-background-action",
      "color-background-scrim",
    ]);
    expect(semantic.foreground.map((x) => x.name)).toEqual([
      "color-foreground-faint",
    ]);
  });

  it("puts a semantic colour with no listed property under other", () => {
    expect(semantic.other.map((x) => x.name)).toEqual(["color-unknown-thing"]);
  });

  it("puts every other colour in the component tier", () => {
    expect(component.map((x) => x.name)).toEqual(["footer-link-foreground"]);
  });
});

describe("previewOf", () => {
  it("previews a foreground as text, borders and focus as an outline, the rest as a fill", () => {
    expect(
      ["foreground", "border", "focus", "background", "accent"].map(previewOf),
    ).toEqual(["text", "outline", "outline", "fill", "fill"]);
  });
});

describe("rampOf", () => {
  it("keeps the numbered shades of a family and drops its accents and seed", () => {
    expect(
      rampOf([
        t("ig-gray-50"),
        t("ig-gray-900"),
        t("ig-gray-A100"),
        t("ig-gray-seed"),
      ]).map((x) => x.name),
    ).toEqual(["ig-gray-50", "ig-gray-900"]);
  });

  it("lists a family with no numbered shade by its roles, as the surface is", () => {
    expect(
      rampOf([
        t("ig-surface-base"),
        t("ig-surface-sunken"),
        t("ig-surface-seed"),
      ]).map((x) => x.name),
    ).toEqual(["ig-surface-base", "ig-surface-sunken"]);
  });
});

describe("pick", () => {
  const tokens = [t("radius-badge"), t("radius-card")];

  it("returns the tokens in the order they are named", () => {
    expect(
      pick(tokens, ["radius-card", "radius-badge"], "radius").map(
        (x) => x.name,
      ),
    ).toEqual(["radius-card", "radius-badge"]);
  });

  it("stops the build on a name tokens.json does not have, and says where to fix it", () => {
    expect(() => pick(tokens, ["radius-huge"], "radius")).toThrow(
      'The site shows "radius-huge", which is not a radius token in tokens.json. Rename it in site/src/data or remove it from the list.',
    );
  });
});

describe("the engine tokens", () => {
  const all = [
    { name: "ig-gray-500", value: "#68717d", usage: "" },
    { name: "color-foreground-faint", value: "{ig-gray-500}", usage: "" },
    { name: "caption-color", value: "{color-foreground-faint}", usage: "" },
    { name: "space-md", value: "1rem", usage: "" },
    { name: "space-inset-md", value: "{space-md}", usage: "" },
    { name: "color-background-inverse", value: "#0f172a", usage: "" },
    {
      name: "footer-background",
      value: "{color-background-inverse}",
      usage: "",
    },
    { name: "loop-a", value: "{loop-b}", usage: "" },
    { name: "loop-b", value: "{loop-a}", usage: "" },
  ];

  it("counts a palette step, a raw spacing step and an engine elevation, plain or tinted, as engine tokens, and a role not", () => {
    expect(
      [
        "ig-gray-500",
        "space-md",
        "space-2xl",
        "elevation-8",
        "elevation-tint-13",
      ].every(isEngine),
    ).toBe(true);
    expect(
      [
        "space-inset-md",
        "color-foreground-faint",
        "shadow-action-md",
        "radius-tile",
      ].some(isEngine),
    ).toBe(false);
  });

  it("follows references through a semantic token to the engine step", () => {
    expect(engineOf(all[2], all)).toBe("ig-gray-500");
  });

  it("finds no engine token for a value written as a colour, or for a loop of references", () => {
    expect(engineOf(all[6], all)).toBeUndefined();
    expect(engineOf(all[7], all)).toBeUndefined();
  });

  it("lists each engine token's readers, direct and through a reference", () => {
    const readers = readersOf(all);
    expect(readers["ig-gray-500"].map((t) => t.name)).toEqual([
      "color-foreground-faint",
      "caption-color",
    ]);
    expect(readers["space-md"].map((t) => t.name)).toEqual(["space-inset-md"]);
  });
});

describe("jobOf", () => {
  it("calls a background or a tile a fill", () => {
    expect(jobOf("color-background-tint")).toBe("Fill");
    expect(jobOf("badge-bundle-background")).toBe("Fill");
    expect(jobOf("tile-7")).toBe("Fill");
  });

  it("calls a border or a focus ring a line", () => {
    expect(jobOf("color-border-control")).toBe("Line");
    expect(jobOf("color-focus-ring")).toBe("Line");
  });

  it("calls a foreground text", () => {
    expect(jobOf("color-foreground-link")).toBe("Text");
    expect(jobOf("table-mark-yes-foreground")).toBe("Text");
  });

  it("names a token it cannot place, and where to add its pattern", () => {
    expect(() => jobOf("glow-brand")).toThrow(
      /cannot tell the job of "glow-brand".*JOB_PATTERNS/,
    );
  });

  it("places every token that reads a palette step", () => {
    const all = Object.values(tokens).flatMap((v) =>
      v && typeof v === "object" && "tokens" in v
        ? (v.tokens as { name: string; value: string; usage: string }[])
        : [],
    );
    const readers = readersOf(all);
    const colours = Object.entries(readers)
      .filter(([step]) => step.startsWith("ig-"))
      .flatMap(([, r]) => r.map((x) => x.name));
    expect(colours.length).toBeGreaterThan(0);
    for (const name of colours) expect(() => jobOf(name)).not.toThrow();
  });
});

describe("jobsOf", () => {
  it("lists each job once, fills first", () => {
    expect(
      jobsOf([
        t("color-foreground-info"),
        t("color-background-action-hover"),
        t("color-foreground-link-hover"),
      ]),
    ).toEqual(["Fill", "Text"]);
  });

  it("lists no job for a step no token reads", () => {
    expect(jobsOf([])).toEqual([]);
  });
});
