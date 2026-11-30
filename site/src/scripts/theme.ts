// The theme switch. The page is light until the switch is used; the choice is stored and shared between tabs.
import { changed } from "./events.ts";

const KEY = "igd-theme";
const root = document.documentElement;
const button = document.querySelector<HTMLButtonElement>("[data-theme-toggle]");

const apply = (dark: boolean) => {
  root.setAttribute("data-theme", dark ? "dark" : "light");
  button?.setAttribute("aria-pressed", String(dark));
  changed();
};

button?.addEventListener("click", () => {
  const dark = root.getAttribute("data-theme") !== "dark";
  try {
    // Stores only the dark variant: light is the default.
    if (dark) localStorage.setItem(KEY, "dark");
    else localStorage.removeItem(KEY);
  } catch {}
  reveal(dark);
});

// Switches the variant with a circle that grows from the switch over the page, where the browser can.
const reveal = (dark: boolean) => {
  if (
    !button ||
    !document.startViewTransition ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    apply(dark);
    return;
  }
  const box = button.getBoundingClientRect();
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;
  const radius = Math.hypot(
    Math.max(x, innerWidth - x),
    Math.max(y, innerHeight - y),
  );
  root.setAttribute("data-theme-switch", "");
  const transition = document.startViewTransition(() => apply(dark));
  transition.ready
    .then(() =>
      root.animate(
        {
          clipPath: [
            `circle(0 at ${x}px ${y}px)`,
            `circle(${radius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 480,
          easing:
            getComputedStyle(root).getPropertyValue("--igd-easing-default") ||
            "ease-out",
          pseudoElement: "::view-transition-new(root)",
        },
      ),
    )
    .catch(() => {});
  transition.finished.finally(() => root.removeAttribute("data-theme-switch"));
};

addEventListener("storage", (e) => {
  if (e.key === KEY) apply(e.newValue === "dark");
});

button?.setAttribute(
  "aria-pressed",
  String(root.getAttribute("data-theme") === "dark"),
);
