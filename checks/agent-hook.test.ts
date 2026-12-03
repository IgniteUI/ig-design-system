import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { shouldCheck } from "./agent-hook.ts";

const ROOT = "/repo";
const CLI = path.resolve("dist/cli/checks/cli.js");

describe("shouldCheck", () => {
  it("checks a page and a stylesheet of the site", () => {
    expect(shouldCheck("site/src/pages/concepts.astro", ROOT)).toBe(true);
    expect(shouldCheck("site/src/styles/site.css", ROOT)).toBe(true);
  });

  it("checks the examples of the package", () => {
    expect(shouldCheck("docs/examples/card.html", ROOT)).toBe(true);
  });

  it("takes the absolute path the hook input carries", () => {
    expect(shouldCheck("/repo/site/src/lib/paths.ts", ROOT)).toBe(true);
  });

  it("skips a file outside site/src and docs/examples", () => {
    expect(shouldCheck("src/spec.ts", ROOT)).toBe(false);
    expect(shouldCheck("site/tests/pages.test.ts", ROOT)).toBe(false);
    expect(shouldCheck("/elsewhere/site/src/a.css", ROOT)).toBe(false);
  });

  it("skips a file the check does not read, such as Markdown", () => {
    expect(shouldCheck("docs/examples/README.md", ROOT)).toBe(false);
  });
});

describe("the hook, run as Claude Code runs it", () => {
  const project = fs.mkdtempSync(path.join(os.tmpdir(), "agent-hook-"));
  fs.mkdirSync(path.join(project, "site/src"), { recursive: true });
  fs.writeFileSync(
    path.join(project, "package.json"),
    JSON.stringify({
      scripts: { "check:site": `node ${JSON.stringify(CLI)} check site/src` },
    }),
  );
  afterAll(() => fs.rmSync(project, { recursive: true, force: true }));

  /** Runs the hook on an edit of `file` in the project with the given content. */
  const edit = (file: string, content: string) => {
    fs.writeFileSync(path.join(project, file), content);
    return spawnSync(process.execPath, [path.resolve("checks/agent-hook.ts")], {
      input: JSON.stringify({
        tool_name: "Edit",
        tool_input: { file_path: path.join(project, file) },
      }),
      env: { ...process.env, CLAUDE_PROJECT_DIR: project },
      encoding: "utf8",
    });
  };

  it("passes an edit that reads only real tokens", () => {
    const run = edit(
      "site/src/a.css",
      ".a { border-radius: var(--igd-radius-control); }",
    );
    expect(run.status).toBe(0);
    expect(run.stderr).toBe("");
  });

  it("stops the agent on a token that does not exist, and names it", () => {
    const run = edit(
      "site/src/a.css",
      ".a { border-radius: var(--igd-radius-sm); }",
    );
    expect(run.status).toBe(2);
    expect(run.stderr).toContain("site/src/a.css:1");
    expect(run.stderr).toContain(
      "--igd-radius-sm is not a design system token",
    );
  });

  it("ignores an edit outside the checked folders", () => {
    const run = edit(
      "notes.css",
      ".a { border-radius: var(--igd-radius-sm); }",
    );
    expect(run.status).toBe(0);
  });
});
