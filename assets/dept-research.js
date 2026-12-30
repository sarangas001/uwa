"use strict";
/* Department Research page: publication filter, sort and pagination.
   Shared header / nav / dialog / search / fade-up behaviour lives in site.js. Without JS all sample publications stay visible. */
(function () {
  const { $, $$ } = window.FOM;
  const form = $("#pub-filter");
  const list = $("#pub-list");
  if (!form || !list) return;

  const cards = $$(".pub-card", list);
  const count = $("#pub-count");
  const status = $("#pub-status");
  const selType = $("#f-type");
  const selCluster = $("#f-cluster");
  const selYear = $("#f-year");
  const inputQ = $("#f-q");
  const selSort = $("#f-sort");
  const pageBtns = $$("#pub-pages [data-page]");
  const PAGES = 16; /* 80+ publications at 5 per page (wireframe) */
  const TOTAL = "80+";
  const state = { type: "", cluster: "", year: "", q: "", page: 1 };
  cards.forEach((c, i) => (c.dataset.order = i));

  const titleOf = (c) => c.querySelector("h3").textContent.trim();
  const textOf = (c) => c.textContent.toLowerCase().replace(/\s+/g, " ");

  function sortCards() {
    const by = selSort.value;
    const sorted = [...cards].sort((a, b) => {
      if (by === "title" || by === "author") return titleOf(a).localeCompare(titleOf(b));
      const diff = Number(b.dataset.year) - Number(a.dataset.year);
      if (by === "oldest") return -diff || Number(b.dataset.order) - Number(a.dataset.order);
      return diff || Number(a.dataset.order) - Number(b.dataset.order);
    });
    sorted.forEach((c) => list.append(c));
  }

  function emptyState(kind) {
    $(".empty-state", list)?.remove();
    if (!kind) return;
    const el = document.createElement("div");
    el.className = "empty-state";
    el.setAttribute("role", "status");
    el.innerHTML =
      '<svg aria-hidden="true" class="icon" fill="none" stroke="currentColor" stroke-width="1.6" viewBox="0 0 24 24"><circle cx="10" cy="10" r="7"></circle><path d="m15 15 6 6"></path></svg>' +
      (kind === "none"
        ? "<h3>No results found</h3><p>No publications match the current filters. Try a different keyword, or clear the filters to see every publication.</p>" +
          '<div class="actions"><button class="btn outline" type="button" data-clear>Clear filters</button></div>'
        : "<h3>More publications coming soon</h3><p>The full Department of Management Studies publication record will appear here as it is added to the repository. Return to the first page to see the latest publications.</p>" +
          '<div class="actions"><button class="btn outline" type="button" data-first>Back to page 1</button></div>');
    list.append(el);
  }

  function render() {
    const words = state.q.trim().toLowerCase().split(/\s+/).filter(Boolean);
    let shown = 0;
    cards.forEach((c) => {
      const y = Number(c.dataset.year);
      const ok =
        state.page === 1 &&
        (!state.type || c.dataset.type === state.type) &&
        (!state.cluster || c.dataset.cluster === state.cluster) &&
        (!state.year || (state.year === "earlier" ? y < 2022 : String(y) === state.year)) &&
        words.every((w) => textOf(c).includes(w));
      c.hidden = !ok;
      if (ok) shown++;
    });
    const filtered = state.type || state.cluster || state.year || words.length;
    emptyState(state.page > 1 ? "page" : shown ? "" : "none");
    pageBtns.forEach((b) => {
      const p = b.dataset.page;
      if (p === "prev") b.disabled = state.page === 1;
      else if (p === "next") b.disabled = state.page === PAGES;
      else if (Number(p) === state.page) b.setAttribute("aria-current", "page");
      else b.removeAttribute("aria-current");
    });
    if (state.page > 1) {
      const from = (state.page - 1) * 5 + 1;
      count.innerHTML = "Showing <strong>" + from + "–" + (from + 4) + "</strong> of <strong>" + TOTAL + "</strong> publications";
    } else if (filtered) {
      count.innerHTML = "<strong>" + shown + "</strong> " + (shown === 1 ? "publication matches" : "publications match") + " your filters on this page";
    } else {
      count.innerHTML = "Showing <strong>1–" + shown + "</strong> of <strong>" + TOTAL + "</strong> publications";
    }
    status.textContent = "Page " + state.page + " of " + PAGES + " · " + TOTAL + " publications total";
  }

  function readFilters() {
    state.type = selType.value;
    state.cluster = selCluster.value;
    state.year = selYear.value;
    state.q = inputQ.value;
    state.page = 1;
    render();
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    readFilters();
  });
  [selType, selCluster, selYear].forEach((s) => s.addEventListener("change", readFilters));
  inputQ.addEventListener("search", readFilters); /* native clear (×) button */
  selSort.addEventListener("change", () => {
    sortCards();
    render();
  });

  pageBtns.forEach((b) =>
    b.addEventListener("click", () => {
      const p = b.dataset.page;
      state.page = p === "prev" ? Math.max(1, state.page - 1) : p === "next" ? Math.min(PAGES, state.page + 1) : Number(p);
      render();
      $("#publications").scrollIntoView({ block: "start", behavior: window.FOM.reduced() ? "auto" : "smooth" });
    }),
  );

  list.addEventListener("click", (e) => {
    if (e.target.closest("[data-clear]")) {
      form.reset();
      readFilters();
      selType.focus();
    } else if (e.target.closest("[data-first]")) {
      state.page = 1;
      render();
      pageBtns.find((b) => b.dataset.page === "1")?.focus();
    }
  });

  /* Header search indexes the whole page: show all publications before results open (capture runs first). */
  document.addEventListener(
    "submit",
    (e) => {
      if (e.target.matches(".search")) {
        form.reset();
        readFilters();
      }
    },
    true,
  );

  render();
})();
