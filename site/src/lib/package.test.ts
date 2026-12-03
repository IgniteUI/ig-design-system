import { describe, expect, it } from "vitest";
import { fileTable, inlineCode } from "./package.ts";

const README = `# Package

| File | What it is |
|---|---|
| \`dist/tokens.css\` | Every token. Load it first. |
| \`llms.txt\`, \`llms-full.txt\` | For AI agents. |

After the table.
`;

describe("fileTable", () => {
  it("returns each row with the files it names and its text", () => {
    expect(fileTable(README)).toEqual([
      { files: ["dist/tokens.css"], text: "Every token. Load it first." },
      { files: ["llms.txt", "llms-full.txt"], text: "For AI agents." },
    ]);
  });

  it("names the missing table in its error", () => {
    expect(() => fileTable("# Package\n")).toThrow(
      'README.md has no "| File | What it is |" table',
    );
  });
});

describe("inlineCode", () => {
  it("turns code spans into code elements and escapes the rest", () => {
    expect(inlineCode("Load `a.css` before <b>")).toBe(
      "Load <code>a.css</code> before &lt;b&gt;",
    );
  });
});
