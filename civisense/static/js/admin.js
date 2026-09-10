(() => {
  const root = document.querySelector("[data-admin]");
  if (!root) return;
  const API = window.CiviSenseAPI;
  const tableBody = document.querySelector("#admin-table-body");
  const dialog = document.querySelector("#edit-dialog");
  const form = document.querySelector("#edit-form");
  const errorBox = document.querySelector("#edit-error");
  let records = [];

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  async function load() {
    try {
      const data = await API.request("/api/occurrences");
      records = data.occurrences;
      render();
    } catch (error) {
      tableBody.replaceChildren();
      const row = element("tr");
      const cell = element("td", "", error.message);
      cell.colSpan = 5;
      row.append(cell);
      tableBody.append(row);
    }
  }

  function render() {
    tableBody.replaceChildren();
    if (!records.length) {
      const row = element("tr");
      const cell = element("td", "", "Nenhuma ocorrência cadastrada.");
      cell.colSpan = 5;
      row.append(cell);
      tableBody.append(row);
    }
    records.forEach((record) => {
      const row = element("tr");
      const occurrenceCell = element("td");
      occurrenceCell.append(element("strong", "", record.title), element("small", "", ` · ${record.category_name}`));
      row.append(
        occurrenceCell,
        element("td", "", record.neighborhood),
        badgeCell(record.severity, API.severityLabel(record.severity)),
        badgeCell(record.status, API.statusLabel(record.status)),
      );
      const actionsCell = element("td");
      const actions = element("div", "table-actions");
      const edit = element("button", "button button-secondary button-small", "Editar");
      edit.type = "button";
      edit.addEventListener("click", () => openEdit(record));
      const remove = element("button", "button button-danger button-small", "Excluir");
      remove.type = "button";
      remove.addEventListener("click", () => removeRecord(record));
      actions.append(edit, remove);
      actionsCell.append(actions);
      row.append(actionsCell);
      tableBody.append(row);
    });
  }

  function badgeCell(value, label) {
    const cell = element("td");
    cell.append(element("span", `badge badge-${value}`, label));
    return cell;
  }

  function openEdit(record) {
    errorBox.hidden = true;
    ["id", "title", "description", "category", "neighborhood", "severity", "status", "address", "latitude", "longitude"].forEach((name) => {
      form.elements[name].value = record[name];
    });
    form.elements.happened_at.value = API.dateTimeInput(record.happened_at);
    form.elements.happened_at.dataset.original = record.happened_at;
    form.elements.note.value = "Status atualizado pela administração.";
    dialog.showModal();
  }

  async function submitEdit(event) {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const submit = form.querySelector('button[type="submit"]');
    submit.disabled = true;
    errorBox.hidden = true;
    const payload = Object.fromEntries(new FormData(form));
    const id = payload.id;
    delete payload.id;
    payload.latitude = Number(payload.latitude);
    payload.longitude = Number(payload.longitude);
    const originalTime = form.elements.happened_at.dataset.original;
    payload.happened_at = payload.happened_at === API.dateTimeInput(originalTime)
      ? originalTime : `${payload.happened_at}:00-03:00`;
    try {
      await API.request(`/api/occurrences/${encodeURIComponent(id)}`, { method: "PUT", body: JSON.stringify(payload) });
      dialog.close();
      API.showToast("Ocorrência atualizada com sucesso.");
      await load();
    } catch (error) {
      errorBox.textContent = Object.values(error.fields ?? {}).join(" ") || error.message;
      errorBox.hidden = false;
    } finally {
      submit.disabled = false;
    }
  }

  async function removeRecord(record) {
    if (!window.confirm(`Excluir definitivamente “${record.title}”?`)) return;
    try {
      await API.request(`/api/occurrences/${encodeURIComponent(record.id)}`, { method: "DELETE" });
      API.showToast("Ocorrência excluída.");
      await load();
    } catch (error) {
      API.showToast(error.message);
    }
  }

  document.querySelectorAll("[data-close-dialog]").forEach((button) => button.addEventListener("click", () => button.closest("dialog")?.close()));
  form.addEventListener("submit", submitEdit);
  load();
})();
