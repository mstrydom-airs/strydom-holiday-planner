(() => {
  const form = document.querySelector(".workspace-shell");
  const find = (selector, root = form) => root.querySelector(selector);
  const all = (selector, root = form) => [...root.querySelectorAll(selector)];
  const { changed, flush } = window.workspaceEdits;

  function append(target, template) {
    target.append(template.content.cloneNode(true));
    return target.lastElementChild;
  }

  const picker = find("[data-activity-date]");
  const daily = find("#daily");
  function chooseDay() {
    let active;
    all("[data-day-notes] label").forEach(label => {
      label.hidden = find("textarea", label).name !== "planner_day_" + picker.value;
      if (!label.hidden) active = label;
    });
    if (!picker.value) return;
    if (!active) {
      active = document.createElement("label");
      active.className = "field";
      active.textContent = "Activities, one per line";
      const input = document.createElement("textarea");
      input.name = "planner_day_" + picker.value;
      input.rows = 3;
      input.placeholder = "09:00 Breakfast by the beach";
      active.append(input);
      find("[data-day-notes]").append(active);
    }
    return find("textarea", active);
  }
  function editDay(open, day) {
    daily.hidden = !open;
    find("[data-edit-day]").setAttribute("aria-expanded", String(open));
    if (!open) {
      flush();
      find("[data-edit-day]").focus();
      return;
    }
    picker.value = day || find("[data-trip-filter-date]")?.value || picker.value || picker.dataset.start;
    const editor = chooseDay();
    (editor || picker).focus();
    daily.scrollIntoView({block: "nearest"});
  }
  picker.addEventListener("change", chooseDay);
  find("[data-edit-day]").onclick = () => editDay(daily.hidden);
  find("[data-done-day]").onclick = () => editDay(false);
  find("[data-timeline]").onclick = event => {
    const button = event.target.closest("[data-edit-date]");
    if (button) editDay(true, button.dataset.editDate);
  };

  const currencyFormat = new Intl.NumberFormat("en-AU", {minimumFractionDigits: 2, maximumFractionDigits: 2});
  const dateFormat = new Intl.DateTimeFormat("en-AU", {day: "numeric", month: "short", year: "numeric"});
  const dateText = date => date ? dateFormat.format(new Date(date + "T12:00:00")) : "";
  function bookingLabel(row, price) {
    const field = key => find("[name=booking_" + key + "]", row).value;
    const end = field("end_date") !== field("date") ? dateText(field("end_date")) : "";
    const span = [dateText(field("date")), end].filter(Boolean).join(" – ");
    const times = [field("time"), field("checkout_time")].filter(Boolean).join(" – ");
    const ref = field("reference") && "Ref " + field("reference");
    const name = field("name") || field("category") || "New booking";
    find("[data-name]", row).textContent = name;
    find("[data-booking-meta]", row).textContent = [span, times, ref].filter(Boolean).join(" · ");
    find("[data-price]", row).textContent = price;
    return name;
  }

  function costs() {
    const lines = find("[data-cost-lines]");
    const total = find("[data-totals]");
    const amounts = new Map();
    lines.replaceChildren();
    for (const row of all("[data-cost-row]")) {
      const amount = find("[data-amount]", row).value;
      const currency = find("[data-currency]", row).value;
      const price = amount ? currency + " " + currencyFormat.format(Number(amount)) : "";
      const confirmed = find("[data-confidence]", row).value === "confirmed";
      const name = row.matches(".booking-row") && bookingLabel(row, price);
      if (!amount) continue;
      amounts.set(currency, (amounts.get(currency) || 0) + Math.round(Number(amount) * 100));
      if (!name) continue;
      const line = document.createElement("div");
      line.className = "cost-line";
      const label = document.createElement("span");
      label.textContent = name;
      const value = document.createElement("strong");
      value.className = confirmed ? "confirmed" : "estimate";
      value.textContent = price + (confirmed ? " · Confirmed" : " · Estimated");
      line.append(label, value);
      lines.append(line);
    }
    total.textContent = amounts.size ? "Total" : "Enter a cost on a booking to see the total here.";
    for (const [currency, cents] of amounts) {
      const strong = document.createElement("strong");
      strong.textContent = currency + " " + currencyFormat.format(cents / 100);
      total.append(strong);
    }
    find("[data-empty-bookings]").hidden = Boolean(find(".booking-row"));
  }

  function linkTarget(row) {
    const target = find("[data-link-target]", row);
    const value = find("[name=link_url]", row).value.trim();
    target.hidden = !/^https?:\/\//i.test(value);
    if (!target.hidden) target.href = value;
    else target.removeAttribute("href");
  }
  all(".link-row").forEach(linkTarget);
  find("[data-add-link]").onclick = () => {
    const row = append(find("#link-rows"), find("#link-template"));
    find("input", row).focus();
  };
  find("[data-add-booking]").onclick = () => {
    const row = append(find("#booking-rows"), find("#booking-template"));
    costs();
    row.scrollIntoView({block: "start"});
    find("[name=booking_category]", row).focus({preventScroll: true});
  };
  form.addEventListener("click", async event => {
    const button = event.target.closest("[data-done-booking]");
    if (button && await flush()) {
      const row = button.closest("details");
      row.open = false;
      find("summary", row).focus();
    }
    const remove = event.target.closest("[data-remove]");
    if (!remove) return;
    const row = remove.closest("[data-item-row]");
    if (row.matches(".booking-row") && !confirm("Remove this booking?")) return;
    const group = row.closest("[data-group]").dataset.group;
    const next = row.nextElementSibling || row.previousElementSibling;
    const fallback = row.closest("[data-list]")?.querySelector("[data-add-item]") || find("[data-add-booking]");
    row.remove();
    (next?.querySelector("textarea, summary, button") || fallback).focus();
    costs();
    progress();
    changed(group);
  });

  function size(input) {
    if (!input.offsetWidth) return;
    input.style.height = "auto";
    input.style.height = Math.max(44, input.scrollHeight + 2) + "px";
  }
  function progress() {
    for (const list of all("[data-list]")) {
      const tasks = all("[data-rows] textarea", list).filter(input => input.value.trim());
      const checked = tasks.filter(input => find("[type=checkbox]", input.closest(".item-row")).checked);
      const bar = find("progress", list);
      bar.max = tasks.length || 1;
      bar.value = checked.length;
      find("[data-progress]", list).textContent = checked.length + " of " + tasks.length;
    }
  }
  function addItem(list, text = "") {
    const existing = all("textarea", list).find(field => field.value.trim().toLowerCase() === text.toLowerCase());
    const input = existing || find("textarea", append(find("[data-rows]", list), find("template", list)));
    if (text && !existing) {
      input.value = text;
      input.dispatchEvent(new Event("input", {bubbles: true}));
    }
    if (!text) input.focus();
    size(input);
  }
  all("[data-list]").forEach(list => {
    find("[data-add-item]", list).onclick = () => addItem(list);
    list.addEventListener("keydown", event => {
      if (event.key !== "Enter" || !event.target.matches("textarea")) return;
      event.preventDefault();
      addItem(list);
    });
  });
  find("[data-suggestions]").onclick = event => {
    const button = event.target.closest("[data-suggest]");
    if (!button) return;
    addItem(find("[data-list=" + button.dataset.suggest + "]"), button.value);
    button.remove();
  };
  form.addEventListener("input", event => {
    const target = event.target;
    const row = target.closest(".item-row");
    if (row) {
      const text = find("textarea", row);
      const checkbox = find("[type=checkbox]", row);
      const status = find("[name=task_status], [name=packed]", row);
      if (status.name === "packed") status.value = checkbox.checked ? "1" : "0";
      else status.value = checkbox.checked ? "Done" : "To do";
      checkbox.setAttribute("aria-label", "Mark " + (text.value || "item") + " complete");
      find("[data-remove]", row).setAttribute("aria-label", "Remove " + (text.value || "item"));
      size(text);
      progress();
    }
    if (target.closest("[data-cost-row]")) costs();
    if (target.name === "link_url") linkTarget(target.closest(".link-row"));
  });
  const resize = () => all(".item-row textarea").forEach(size);
  form.addEventListener("tabshown", resize);
  window.addEventListener("resize", resize);
  form.addEventListener("saved", costs);
  costs();
  progress();
})();
