#!/usr/bin/env node
// Checks a site against the design system.
// Usage: ig-design-system check <dir or file> [...] [--ignore <text>] [--strict] [--px[=<types>]]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { CHECKS, SOURCES } from "./rules.js";
import { checkText, declaredNames } from "./site.js";
import { walk } from "./walk.js";
const SKIPPED = new Set(["node_modules", "dist", ".astro", ".git", "build"]);
const HELP = `ig-design-system check <dir or file> [...] [--ignore <text>] [--strict] [--px[=<types>]]

Rules:
${CHECKS.map((c) => `  ${c.id.padEnd(18)}${c.reports}${c.flag ? ` (only with ${c.flag})` : ""}`).join("\n")}

Options:
  --ignore <text>   skip every path that contains <text>; repeat it for more
  --strict          also report colour literals
  --px[=<types>]    also report px lengths; <types> limits it to those file types, such as --px=astro,css
`;
/** The stylesheets of the package, beside the compiled command or under dist/ in the repository. */
const packageCss = () => {
    const here = path.dirname(fileURLToPath(import.meta.url));
    for (const dir of [path.join(here, "../.."), path.join(here, "../dist")]) {
        const files = ["tokens.css", "theme.css"].map((f) => path.join(dir, f));
        if (files.every((f) => fs.existsSync(f)))
            return files.map((f) => fs.readFileSync(f, "utf8")).join("\n");
    }
    throw new Error("tokens.css and theme.css were not found beside the command. Reinstall ig-design-system.");
};
const fail = (message) => {
    console.error(message);
    process.exit(1);
};
const [command, ...rest] = process.argv.slice(2);
if (!command || command === "--help" || rest.includes("--help")) {
    console.log(HELP);
    process.exit(0);
}
if (command !== "check")
    fail(`Unknown command "${command}". The only command is check.\n\n${HELP}`);
// The file types the command reads, such as css and astro.
const TYPES = SOURCES.source.replace(/^\\\.\(|\)\$$/g, "").split("|");
/** The file types of a --px value, or null when the value is not a list of them. */
const pxTypes = (value) => {
    const types = value.split(",").map((t) => t.trim().replace(/^\./, ""));
    return types.length && types.every((t) => TYPES.includes(t))
        ? new Set(types)
        : null;
};
const ignore = [];
const targets = [];
let strict = false;
// null: the px rule is off; "all": every file; a set: only files of those types.
let px = null;
for (let i = 0; i < rest.length; i++) {
    const arg = rest[i];
    if (arg === "--strict")
        strict = true;
    else if (arg === "--px") {
        // A next argument that names only file types belongs to --px; a directory comes before --px or after the list.
        const types = rest[i + 1] ? pxTypes(rest[i + 1]) : null;
        px = types ?? "all";
        if (types)
            i++;
    }
    else if (arg.startsWith("--px=")) {
        const value = arg.slice("--px=".length);
        px =
            pxTypes(value) ??
                fail(`--px takes file types the command reads: ${TYPES.join(", ")}. Got "${value}".`);
    }
    else if (arg === "--ignore" || arg.startsWith("--ignore=")) {
        const text = arg === "--ignore" ? rest[++i] : arg.slice("--ignore=".length);
        if (!text || text.startsWith("--"))
            fail("--ignore needs a value, for example --ignore src/vendor.");
        ignore.push(text);
    }
    else if (arg.startsWith("--"))
        fail(`Unknown option ${arg}. Valid options: --ignore, --strict, --px, --help.`);
    else
        targets.push(arg);
}
if (!targets.length)
    fail("Nothing to check. Pass a directory or a file, for example: ig-design-system check src.");
const skipped = (p) => SKIPPED.has(path.basename(p)) || ignore.some((text) => p.includes(text));
const files = targets.flatMap((t) => {
    if (!fs.existsSync(t))
        fail(`${t} does not exist.`);
    return walk(t, SOURCES, skipped);
});
if (!files.length)
    fail(`No source file to check under ${targets.join(", ")}. Check the path and the --ignore values; the command reads ${TYPES.join(", ")} files.`);
const texts = new Map(files.map((f) => [f, fs.readFileSync(f, "utf8")]));
const known = declaredNames(packageCss());
for (const text of texts.values())
    for (const name of declaredNames(text))
        known.add(name);
let count = 0;
for (const [file, text] of texts)
    for (const f of checkText(text, known, {
        strict,
        px: px === "all" || (px?.has(path.extname(file).slice(1)) ?? false),
        file,
    })) {
        count++;
        console.log(`${file}:${f.line}  ${f.rule}: ${f.message}`);
    }
console.log(count
    ? `ig-design-system check: ${count} finding(s) in ${files.length} files`
    : `ig-design-system check: pass (${files.length} files)`);
process.exit(count ? 1 : 0);
