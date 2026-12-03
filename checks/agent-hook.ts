// Claude Code PostToolUse hook: runs check:site after an edit under site/src/ or docs/examples/ and shows the agent what it reports.
// .claude/settings.json runs it with the hook input on stdin.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { isMain } from "../src/main.ts";

const CHECKED_DIRS = ["site/src/", "docs/examples/"];
const CHECKED_EXTENSIONS = new Set([
  ".astro",
  ".css",
  ".html",
  ".ts",
  ".tsx",
  ".jsx",
  ".js",
  ".mjs",
]);

/** Whether an edit to the file can change what check:site reports. */
export const shouldCheck = (file: string, root: string) => {
  const relative = path
    .relative(root, path.resolve(root, file))
    .split(path.sep)
    .join("/");
  return (
    CHECKED_DIRS.some((dir) => relative.startsWith(dir)) &&
    CHECKED_EXTENSIONS.has(path.extname(relative))
  );
};

if (isMain(import.meta.url)) {
  const root = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();
  let file: unknown;
  try {
    file = JSON.parse(fs.readFileSync(0, "utf8")).tool_input?.file_path;
  } catch {
    process.exit(0);
  }
  if (typeof file !== "string" || !shouldCheck(file, root)) process.exit(0);
  const run = spawnSync("npm", ["run", "--silent", "check:site"], {
    cwd: root,
    encoding: "utf8",
    shell: process.platform === "win32",
  });
  if (run.status === 0) process.exit(0);
  // Exit code 2 shows stderr to the agent, which fixes the findings before it goes on.
  process.stderr.write(
    `check:site reports these findings. Fix each one before going on; look a token name up in llms-full.txt or dist/tokens.json:\n${run.stdout}${run.stderr}`,
  );
  process.exit(2);
}
