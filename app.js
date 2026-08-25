const searchInput = document.querySelector("#extension-search");
const filterButtons = [...document.querySelectorAll(".filter")];
const cards = [...document.querySelectorAll(".extension-card")];
const emptyState = document.querySelector("#empty-state");

let activeFilter = "all";

function normalize(value) {
  return value.trim().toLocaleLowerCase("zh-CN");
}

function updateCatalog() {
  const query = normalize(searchInput?.value ?? "");
  let visibleCount = 0;

  cards.forEach((card) => {
    const searchableText = normalize(`${card.dataset.search} ${card.textContent}`);
    const matchesSearch = !query || searchableText.includes(query);
    const matchesFilter = activeFilter === "all" || card.dataset.category === activeFilter;
    const isVisible = matchesSearch && matchesFilter;

    card.hidden = !isVisible;
    if (isVisible) visibleCount += 1;
  });

  emptyState.hidden = visibleCount !== 0;
}

searchInput?.addEventListener("input", updateCatalog);

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    filterButtons.forEach((item) => {
      const isActive = item === button;
      item.classList.toggle("active", isActive);
      item.setAttribute("aria-pressed", String(isActive));
    });
    updateCatalog();
  });
});

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const revealItems = document.querySelectorAll(".reveal");

if (reducedMotion || !("IntersectionObserver" in window)) {
  revealItems.forEach((item) => item.classList.add("visible"));
} else {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.08 }
  );

  revealItems.forEach((item) => observer.observe(item));
}

const year = document.querySelector("#current-year");
if (year) year.textContent = new Date().getFullYear();
