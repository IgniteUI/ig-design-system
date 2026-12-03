// Reads the file table of the README, so the site describes each shipped file in the README's words.

/** A row of the README's file table: the files it names and what they are. */
export type FileRow = { files: string[]; text: string };

const HEADER = "| File | What it is |";

/** The rows of the README's "| File | What it is |" table, in order. */
export const fileTable = (readme: string): FileRow[] => {
  const start = readme.indexOf(HEADER);
  if (start === -1)
    throw new Error(
      `README.md has no "${HEADER}" table. The page "What's in the package" reads it; restore the table or change site/src/lib/package.ts.`,
    );
  const lines = readme.slice(start).split("\n").slice(2);
  const rows: FileRow[] = [];
  for (const line of lines) {
    if (!line.startsWith("|")) break;
    const [, files, text] = line.split(/\s*\|\s*/);
    rows.push({
      files: [...files.matchAll(/`([^`]+)`/g)].map((m) => m[1]),
      text,
    });
  }
  return rows;
};

const escapeHtml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Markdown text with code spans only, as HTML. */
export const inlineCode = (text: string) =>
  escapeHtml(text).replace(/`([^`]+)`/g, "<code>$1</code>");
