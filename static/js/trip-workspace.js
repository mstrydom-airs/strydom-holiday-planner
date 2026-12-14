// Serialise writes so a slower response can never undo a newer edit.
(() => {
  const form = document.querySelector(".workspace-shell");
  const find = selector => document.querySelector(selector);
  const status = find("[data-workspace-save-status]");
  const retry = find("[data-retry]");
  const pending = new Set();
  const menu = find(".more");
  const csrf = form.elements.csrf_token.value;
  let timer;
  let writing;
  let busy = false;
  let lastGroup;

  function message(text, failed = false) {
    status.textContent = text;
    status.classList.toggle("form-error", failed);
    retry.hidden = !failed;
  }

  function changed(group) {
    pending.add(group);
    if (group === "setup" || group === "bookings") lastGroup = group;
    message("Saving…");
    clearTimeout(timer);
    timer = setTimeout(flush, 500);
  }

  function updateDates(data) {
    if (pending.has("setup") || pending.has("bookings")) return;
    const start = find("#setup .date-from");
    const end = find("#setup .date-to");
    const picker = find("[data-activity-date]");
    start.value = data.start;
    if (end) {
      end.min = data.start;
      end.value = data.end;
    }
    if (find("#daily").hidden || !picker.value) picker.value = data.start;
    picker.dataset.start = data.start;
    picker.dataset.end = data.end;
    const rows = [...form.querySelectorAll(".booking-row")].filter(row =>
      [...row.querySelectorAll("input, textarea, select")].some(field =>
        !field.matches("[data-confidence],[data-currency]") && field.value));
    if (rows.length !== data.dates.length) return;
    rows.forEach((row, i) => {
      const [from, to, missing] = data.dates[i];
      const hint = row.querySelector("[data-missing]");
      hint.hidden = !missing;
      hint.textContent = missing ? "Missing " + missing : "";
      row.querySelector("[name=booking_date]").value = from || "";
      row.querySelector("[name=booking_end_date]").value = to || "";
    });
  }

  function refresh(data, groups) {
    if (groups.has("setup") || groups.has("bookings")) {
      find("[data-summary]").innerHTML = data.summary;
      document.title = data.title + " — Strydom Travel Hub";
      updateDates(data);
    }
    if (groups.has("setup") && !find("[data-shared] details[open]")) find("[data-shared]").innerHTML = data.shared;
    if (groups.has("setup") || groups.has("bookings") || groups.has("itinerary")) {
      const timeline = find("[data-timeline]");
      const days = new Map([...timeline.querySelectorAll("[data-trip-day]")].map(day => [day.dataset.tripDay, day.open]));
      const filters = [...timeline.querySelectorAll("select")].map(item => item.value);
      timeline.innerHTML = data.timeline;
      timeline.querySelectorAll("[data-trip-day]").forEach(day => {
        if (days.has(day.dataset.tripDay)) day.open = days.get(day.dataset.tripDay);
      });
      timeline.querySelectorAll("select").forEach((item, i) => {
        if ([...item.options].some(opt => opt.value === filters[i])) item.value = filters[i];
      });
      filterDays();
    }
    const ideas = find("[data-suggestions]");
    const expanded = ideas.querySelector("details")?.open;
    ideas.innerHTML = data.suggestions;
    if (expanded !== undefined && ideas.firstElementChild) ideas.firstElementChild.open = expanded;
    form.dispatchEvent(new Event("saved"));
  }

  async function save() {
    while (pending.size) {
      const groups = new Set(pending);
      const data = new FormData(form);
      if (lastGroup) data.set("active_tab", lastGroup === "setup" ? "overview" : "bookings");
      lastGroup = null;
      data.set("autosave", "1");
      for (const group of groups) data.append("changed", group);
      const invalid = [...form.querySelectorAll("input:invalid, select:invalid, textarea:invalid")].find(el => groups.has(el.closest("[data-group]")?.dataset.group));
      if (invalid) {
        message("Check the highlighted field", true);
        return false;
      }
      pending.clear();
      try {
        const response = await fetch(form.action, {method: "POST", body: data});
        if (!response.ok) throw new Error("Save failed");
        const result = await response.json();
        if (!result.ok) throw new Error("Save failed");
        refresh(result, groups);
      } catch {
        for (const group of groups) pending.add(group);
        message("Changes not saved", true);
        return false;
      }
    }
    message("Saved just now");
    return true;
  }

  function flush() {
    clearTimeout(timer);
    if (!writing && pending.size) writing = save().finally(() => { writing = null; });
    return writing || Promise.resolve(true);
  }

  form.addEventListener("input", event => {
    const field = event.target;
    if (!field.name && field.type !== "checkbox") return;
    changed(field.closest("[data-group]").dataset.group);
  });
  form.addEventListener("submit", event => { event.preventDefault(); flush(); });
  retry.addEventListener("click", () => {
    const invalid = form.querySelector("input:invalid, select:invalid, textarea:invalid");
    if (!invalid) return flush();
    if (invalid.closest("#setup")) editTrip(true);
    else showTab(invalid.closest("[data-group]").dataset.group);
    for (let p = invalid.parentElement; p; p = p.parentElement) if (p.matches("details")) p.open = true;
    invalid.reportValidity();
  });
  window.addEventListener("beforeunload", event => {
    if (writing || pending.size || busy) {
      event.preventDefault();
      event.returnValue = true;
    }
  });
  document.addEventListener("visibilitychange", () => { if (document.hidden) flush(); });
  document.addEventListener("click", async event => {
    const link = event.target.closest("a[href]");
    if (!link || link.target || event.ctrlKey || event.metaKey || (!pending.size && !writing)) return;
    event.preventDefault();
    if (await flush()) location.assign(link.href);
  });
  document.addEventListener("submit", async event => {
    const other = event.target;
    if (other === form) return;
    event.preventDefault();
    if (other.dataset.confirm && !confirm(other.dataset.confirm)) return;
    if (await flush()) other.submit();
  });

  function editTrip(open) {
    find("#setup").hidden = !open;
    find("[data-edit-trip]").setAttribute("aria-expanded", String(open));
    if (open) form.elements.title.focus();
    else find("[data-edit-trip]").focus();
  }
  find("[data-edit-trip]").onclick = () => editTrip(find("#setup").hidden);
  find("[data-done-setup]").onclick = async () => { if (await flush()) editTrip(false); };
  document.addEventListener("click", event => { if (!menu.contains(event.target)) menu.open = false; });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && menu.open) {
      menu.open = false;
      menu.querySelector("summary").focus();
    }
  });

  const select = bindTabs(find(".workspace-tabs"), tab => {
    const key = tab.dataset.workspaceTab;
    form.elements.active_tab.value = key;
    find("[data-shared]").hidden = key !== "checklist";
    history.replaceState(null, "", "#" + key);
    if (find(".workspace-tabs").getBoundingClientRect().top <= 1) {
      find(".workspace-tabs").scrollIntoView();
    }
  });
  function showTab(key) {
    const keys = { tasks: "checklist", packing: "checklist", documents: "bookings", budget: "bookings" };
    const target = keys[key] || key;
    select([...find(".workspace-tabs").children].find(tab => tab.dataset.workspaceTab === target) || find("#tab-itinerary"));
    if (key === "edit") editTrip(true);
    if (key === "planner") find("[data-edit-day]").click();
    if (key === "assistant") find("#notes").open = true;
    if (key === "documents") find("[data-show-import]").click();
    if (key === "budget") find("#budget").scrollIntoView();
    form.dispatchEvent(new Event("tabshown"));
  }
  window.addEventListener("hashchange", () => showTab(location.hash.slice(1)));
  document.addEventListener("DOMContentLoaded", () => showTab(location.hash.slice(1)));
  form.addEventListener("click", event => {
    if (event.target.closest("[data-go-bookings]")) {
      showTab("bookings");
      find("[data-add-booking]").click();
    }
    if (event.target.closest("[data-close-details]")) event.target.closest("details").open = false;
  });

  function filterDays() {
    if (!find("[data-trip-filter-type]")) return;
    const filter = find("[data-trip-filter-type]").value;
    const date = find("[data-trip-filter-date]").value;
    let count = 0;
    form.querySelectorAll("[data-trip-day]").forEach(day => {
      day.querySelectorAll(".event").forEach(row => {
        const category = row.dataset.category;
        const matches = filter === "all" || filter === category ||
          (filter === "key" && category !== "activity") ||
          (filter === "stay" && ["accommodation", "caravan stand"].includes(category));
        row.hidden = !matches;
      });
      const shown = day.querySelector(".event:not([hidden])");
      if (shown) day.querySelector(".day-title").textContent =
        filter === "all" ? day.querySelector(".day-title").dataset.original : shown.querySelector("strong").textContent;
      day.hidden = !shown || Boolean(date && date !== day.dataset.tripDay);
      if (!day.hidden) count++;
      if (date && !day.hidden) day.open = true;
    });
    find("[data-no-events]").hidden = count > 0;
  }
  find("[data-timeline]").addEventListener("change", filterDays);

  // Flush edits before an import, lookup or stay removal rewrites the saved trip.
  async function action(url, body, feedback) {
    if (busy) return;
    busy = true;
    if (!(await flush())) {
      busy = false;
      return;
    }
    form.inert = true;
    message("Updating bookings…");
    try {
      const response = await fetch(url, {method: "POST", headers: {"X-CSRFToken": csrf}, body});
      const result = await response.json();
      if (!result.ok) throw new Error(result.error);
      busy = false;
      try {
        if (feedback) sessionStorage.setItem("tripImport", JSON.stringify(result.summary));
      } catch { /* The import is saved even when storage is disabled. */ }
      history.replaceState(null, "", "#bookings");
      location.reload();
    } catch (error) {
      busy = false;
      form.inert = false;
      message("Update failed. Try again.");
      if (feedback) feedback.textContent = error.message || "Check the files and try again.";
    }
  }
  form.addEventListener("click", event => {
    const remove = event.target.closest("[data-delete-stay]");
    if (remove && confirm(remove.dataset.confirm)) {
      const row = remove.closest(".booking-row");
      const body = new FormData();
      for (const [key, name] of [["name", "name"], ["start","date"], ["end", "end_date"]]) {
        body.set("stay_" + key, row.querySelector("[name=booking_" + name + "]").value);
      }
      action(remove.dataset.deleteStay, body);
    }
  });
  const lookup = find("[data-lookup]");
  if (lookup) lookup.onclick = () => action(lookup.dataset.lookup, null);
  const panel = find("#import");
  const feedback = find("[data-document-import-status]");
  find("[data-show-import]").onclick = event => {
    panel.hidden = !panel.hidden;
    event.currentTarget.setAttribute("aria-expanded", String(!panel.hidden));
    if (!panel.hidden) find("[data-paste]").focus();
  };
  find("[data-extract-booking]").onclick = () => {
    const confirmation = find("[data-paste]").value.trim();
    if (!confirmation) {
      feedback.textContent = "Paste the confirmation first.";
      return;
    }
    const body = new FormData();
    body.set("confirmation", confirmation);
    action(panel.dataset.documentImportUrl, body, feedback);
  };
  find("[data-document-import-file]").onchange = event => {
    if (!event.target.files.length) return;
    const body = new FormData();
    for (const file of event.target.files) body.append("files", file);
    event.target.value = "";
    action(panel.dataset.documentImportUrl, body, feedback);
  };
  try {
    const summary = JSON.parse(sessionStorage.getItem("tripImport"));
    if (summary) {
      sessionStorage.removeItem("tripImport");
      message("Imported · " + summary.bookings + " bookings · " + summary.activities + " activities");
    }
  } catch { /* Private browsing can disable session storage. */ }
  window.workspaceEdits = { changed, flush };
})();
