// The family picker of the Engine page: shows one palette family at a time, and every family while the filter is on.
const picker = document.querySelector<HTMLElement>("[data-family-picker]");
const select = picker?.querySelector("select");
const filter = document.querySelector<HTMLInputElement>("[data-filter]");
const rows = [...document.querySelectorAll<HTMLElement>("[data-family]")];

if (picker && select && rows.length) {
  const show = (filtering = Boolean(filter?.value.trim())) => {
    picker.hidden = filtering;
    for (const row of rows)
      row.toggleAttribute(
        "data-family-off",
        !filtering && row.dataset.family !== select.value,
      );
  };

  // Opens the family of a step the address points at, such as engine/#ig-primary-600.
  const follow = () => {
    const target = location.hash
      ? document.getElementById(location.hash.slice(1))
      : null;
    const family =
      target?.closest<HTMLElement>("[data-family]")?.dataset.family;
    if (!target || !family) return;
    select.value = family;
    show();
    target.scrollIntoView();
  };

  select.addEventListener("change", () => show());
  filter?.addEventListener("input", () => show());
  addEventListener("hashchange", follow);
  addEventListener("keydown", (e) => {
    if (e.key === "Escape") queueMicrotask(() => show());
  });
  picker.hidden = false;
  // On load the address can hold a filter the filter's own script has not read yet.
  show(
    Boolean(
      filter?.value.trim() || new URL(location.href).searchParams.get("q"),
    ),
  );
  follow();
}
