// Cuts an example of the package into the pieces a Guide page prints.

/** The rules under the `/* title *\/` line of a stylesheet, up to the next of the given titles. */
export const cssSection = (
  css: string,
  title: string,
  titles: readonly string[],
) => {
  const header = (t: string) => `\n/* ${t} */\n`;
  const start = css.indexOf(header(title));
  if (start === -1)
    throw new Error(
      `The stylesheet has no "/* ${title} */" line. Change the example or the Guide page that prints it.`,
    );
  const from = start + header(title).length;
  const ends = titles
    .map((t) => css.indexOf(header(t), from))
    .filter((i) => i !== -1);
  return css.slice(from, ends.length ? Math.min(...ends) : undefined).trim();
};

/** The markup of the element with the given tag and id, with the comment line above it. */
export const elementById = (html: string, tag: string, id: string) => {
  const open = new RegExp(
    `(?:<!--[^\\n]*-->\\n)?<${tag}\\b[^>]*\\bid="${id}"[^>]*>`,
  );
  const m = html.match(open);
  if (!m || m.index === undefined)
    throw new Error(
      `The example has no <${tag} id="${id}">. Change the example or the Guide page that prints it.`,
    );
  const end = html.indexOf(`</${tag}>`, m.index);
  return html.slice(m.index, end + `</${tag}>`.length);
};
