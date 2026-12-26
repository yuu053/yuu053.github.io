const form = document.querySelector("#entry-filter");
const items = [...document.querySelectorAll("[data-entry]")];
const count = document.querySelector("#entry-count");
const empty = document.querySelector("#no-entries");
const { q, category, tag } = form.elements;
const fields = [q, category, tag].filter(Boolean);
const toggle = form.querySelector(".toggle");
const active = document.querySelector("#active-filters");
toggle.addEventListener("click", () => {
  toggle.setAttribute("aria-expanded", String(toggle.getAttribute("aria-expanded") !== "true"));
});
const normalize = value => value.normalize("NFKC").toLocaleLowerCase("ja");
const indexed = items.map(item => ({
  item,
  text: normalize(item.dataset.keywords),
  tags: JSON.parse(item.dataset.tags),
  categories: JSON.parse(item.dataset.categories),
}));

function update() {
  const words = normalize(q.value.trim()).split(/\s+/).filter(Boolean);
  let visible = 0;
  for (const { item, text, tags, categories } of indexed) {
    const matches = (!category?.value || categories.includes(category.value)) &&
      (!tag.value || tags.includes(tag.value)) && words.every(word => text.includes(word));
    item.hidden = !matches;
    if (matches) visible++;
  }
  count.textContent = visible + " 件";
  const selected = [category, tag].filter(field => field?.value).length;
  active.textContent = selected ? String(selected) : "";
  empty.hidden = visible !== 0;
  const url = new URL(location.href);
  for (const field of fields) {
    if (field.value) url.searchParams.set(field.name, field.value);
    else url.searchParams.delete(field.name);
  }
  history.replaceState(null, "", url);
}
const initial = new URLSearchParams(location.search);
for (const field of fields) field.value = initial.get(field.name) ?? "";
if (category?.value || tag.value) toggle.setAttribute("aria-expanded", "true");
form.addEventListener("input", update);
form.addEventListener("submit", event => { event.preventDefault(); update(); });
form.addEventListener("reset", event => {
  event.preventDefault();
  for (const field of fields) field.value = "";
  update();
});
form.hidden = false;
update();
