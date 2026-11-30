const form = document.querySelector("#entry-filter");
const items = [...document.querySelectorAll("[data-entry]")];
const count = document.querySelector("#entry-count");
const empty = document.querySelector("#no-entries");
const { q, category, tag } = form.elements;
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
    const matches = (!category.value || categories.includes(category.value)) &&
      (!tag.value || tags.includes(tag.value)) && words.every(word => text.includes(word));
    item.hidden = !matches;
    if (matches) visible++;
  }
  count.textContent = visible + " 件";
  empty.hidden = visible !== 0;
  const url = new URL(location.href);
  for (const field of [q, category, tag]) {
    if (field.value) url.searchParams.set(field.name, field.value);
    else url.searchParams.delete(field.name);
  }
  history.replaceState(null, "", url);
}
const initial = new URLSearchParams(location.search);
for (const field of [q, category, tag]) field.value = initial.get(field.name) ?? "";
form.addEventListener("input", update);
form.addEventListener("submit", event => { event.preventDefault(); update(); });
form.addEventListener("reset", event => {
  event.preventDefault();
  for (const field of [q, category, tag]) field.value = "";
  update();
});
form.hidden = false;
update();
