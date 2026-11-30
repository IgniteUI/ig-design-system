// The search of every Tokens page: a token is listed when every word typed is in its name, value, use, family or the
// value the page shows for it now. While it has text, the page shows only the results. A ?q= in the address fills it in,
// and the search writes itself back to the address.

const root = document.querySelector<HTMLElement>("[data-token-search-root]");
const input = root?.querySelector<HTMLInputElement>("[data-token-search]");
const count = root?.querySelector<HTMLElement>("[data-token-search-count]");
const main = root?.closest("main");
const items = [
  ...(root?.querySelectorAll<HTMLElement>("[data-token-search-results] li") ??
    []),
];

// The value each token renders in the variant shown now, so a hex code copied from the page finds it. A colour is read
// as hex through a probe element; anything else as the property's own value. Worked out once per variant.
let cache: Map<HTMLElement, string> | undefined;
// Any CSS colour, oklch included, as sRGB hex: drawn on a one-pixel canvas and read back.
const pixel = document
  .createElement("canvas")
  .getContext("2d", { willReadFrequently: true });
const hex = (colour: string) => {
  if (!pixel) return "";
  pixel.clearRect(0, 0, 1, 1);
  pixel.fillStyle = colour;
  pixel.fillRect(0, 0, 1, 1);
  const [r, g, b] = pixel.getImageData(0, 0, 1, 1).data;
  return `#${[r, g, b].map((n) => n.toString(16).padStart(2, "0")).join("")}`;
};
const rendered = (item: HTMLElement) => {
  if (!cache) {
    cache = new Map();
    const probe = document.createElement("i");
    probe.hidden = true;
    document.body.append(probe);
    const style = getComputedStyle(document.documentElement);
    for (const each of items) {
      const property = each.dataset.property;
      if (!property) continue;
      const raw = style.getPropertyValue(property).trim().toLowerCase();
      probe.style.color = "";
      probe.style.color = `var(${property})`;
      const colour = getComputedStyle(probe).color;
      // A token that is not a colour leaves the probe at its inherited colour, which says nothing about it.
      probe.style.color = "transparent";
      probe.style.color = `var(${property}, transparent)`;
      const isColour =
        getComputedStyle(probe).color === colour &&
        !/^-?[\d.]+(px|rem|em|ms|s|%)?$/.test(raw);
      cache.set(each, `${raw} ${isColour ? hex(colour) : ""}`);
    }
    probe.remove();
  }
  return cache.get(item) ?? "";
};

if (input && count && main) {
  const idle = count.textContent ?? "";
  const apply = () => {
    // A pasted var(--name) is searched as the name.
    const words = input.value
      .toLowerCase()
      .replace(/var\(|\)/g, " ")
      .split(/\s+/)
      .filter(Boolean);
    let shown = 0;
    for (const item of items) {
      const text = `${item.dataset.search ?? ""} ${words.length ? rendered(item) : ""}`;
      const match = words.length > 0 && words.every((w) => text.includes(w));
      item.hidden = !match;
      if (match) shown++;
    }
    main.toggleAttribute("data-searching", words.length > 0);
    count.textContent = !words.length
      ? idle
      : shown
        ? `${shown} ${shown === 1 ? "token matches" : "tokens match"}.`
        : "No token matches. Try a shorter word, such as hover or inset.";
    const url = new URL(location.href);
    if (input.value) url.searchParams.set("q", input.value);
    else url.searchParams.delete("q");
    history.replaceState(null, "", url);
  };
  input.addEventListener("input", apply);
  // Escape clears the search wherever the focus is.
  addEventListener("keydown", (e) => {
    if (e.key === "Escape" && input.value) {
      input.value = "";
      apply();
    }
  });
  // The variant changes the values a token renders, so the results follow a switch.
  new MutationObserver(() => {
    cache = undefined;
    apply();
  }).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  const query = new URLSearchParams(location.search).get("q");
  if (query) input.value = query;
  apply();
}
