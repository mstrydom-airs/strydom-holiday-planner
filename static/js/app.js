// Tabs share one keyboard pattern. Each list has a single Tab stop.
function bindTabs(list, activate) {
  const tabs = [...list.querySelectorAll('[role="tab"]')];
  function select(tab, focus = false) {
    tabs.forEach(item => {
      const active = item === tab;
      item.setAttribute("aria-selected", String(active));
      item.tabIndex = active ? 0 : -1;
      document.getElementById(item.getAttribute("aria-controls")).hidden = !active;
    });
    if (focus) tab.focus();
    activate(tab);
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => select(tab));
    tab.addEventListener("keydown", event => {
      const targets = { Home: 0, End: tabs.length - 1, ArrowRight: index + 1, ArrowLeft: index - 1 };
      if (!(event.key in targets)) return;
      event.preventDefault();
      select(tabs[(targets[event.key] + tabs.length) % tabs.length], true);
    });
  });
  return select;
}

(() => {
  const dialog = document.querySelector("#new-trip");
  const familyList = document.querySelector(".household-tabs");
  const query = new URLSearchParams(location.search);
  if (dialog) {
    const select = bindTabs(familyList, tab => {
      const key = tab.dataset.householdTab;
      dialog.querySelector('input[value="' + key + '"]').checked = true;
      try { sessionStorage.setItem("tripFamily", key); } catch { /* Storage can be blocked in an iframe. */ }
    });
    let last;
    try { last = sessionStorage.getItem("tripFamily"); } catch { /* First family is the default. */ }
    select([...familyList.children].find(tab => tab.dataset.householdTab === last) || familyList.firstElementChild);
    document.querySelectorAll("[data-new-trip]").forEach(link => {
      link.addEventListener("click", event => {
        event.preventDefault();
        dialog.showModal();
      });
    });
    dialog.querySelectorAll("[data-close-dialog]").forEach(btn => {
      btn.addEventListener("click", () => dialog.close());
    });
    const length = dialog.querySelector("[name=trip_kind]");
    const end = dialog.querySelector(".date-to");
    length.addEventListener("change", () => {
      end.closest("label").hidden = end.disabled = length.value === "day_trip";
    });
    dialog.querySelector("form").addEventListener("submit", () => {
      const family = dialog.querySelector("[name=travelers]:checked").value;
      try { sessionStorage.setItem("tripFamily", family); } catch { /* No persistent selection. */ }
    });
    if (query.get("new") === "1") {
      history.replaceState(null, "", location.pathname);
      dialog.showModal();
    }
  }

  for (const pair of document.querySelectorAll(".date-range-pair")) {
    const from = pair.querySelector(".date-from");
    const to = pair.querySelector(".date-to");
    if (!to) continue;
    to.min = from.value;
    from.addEventListener("input", () => {
      to.min = from.value;
      if (to.value < from.value) to.value = from.value;
    });
  }
  if (document.querySelector(".mobile-search-form") && !query.get("q")) {
    [...document.querySelectorAll('[name="q"]')].find(input => input.offsetWidth)?.focus();
  }
})();
