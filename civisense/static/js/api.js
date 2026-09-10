(() => {
  class ApiError extends Error {
    constructor(message, status, fields = {}) {
      super(message);
      this.name = "ApiError";
      this.status = status;
      this.fields = fields;
    }
  }

  const csrfToken = () => document.querySelector('meta[name="csrf-token"]')?.content ?? "";

  async function request(url, options = {}) {
    const headers = new Headers(options.headers ?? {});
    headers.set("Accept", "application/json");
    if (options.body && !(options.body instanceof FormData)) {
      headers.set("Content-Type", "application/json");
    }
    if (options.method && options.method !== "GET") {
      headers.set("X-CSRF-Token", csrfToken());
    }

    const response = await fetch(url, { ...options, headers });
    const body = response.status === 204 ? null : await response.json().catch(() => null);
    if (!response.ok) {
      throw new ApiError(
        body?.error?.message ?? "Não foi possível concluir a operação.",
        response.status,
        body?.error?.fields ?? {},
      );
    }
    return body?.data ?? body;
  }

  function showToast(message) {
    const toast = document.querySelector("#toast");
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    window.clearTimeout(showToast.timeoutId);
    showToast.timeoutId = window.setTimeout(() => {
      toast.hidden = true;
    }, 4200);
  }

  function formatDate(value) {
    const date = parseDate(value);
    if (Number.isNaN(date.getTime())) return value;
    return new Intl.DateTimeFormat("pt-BR", {
      dateStyle: "short",
      timeStyle: "short",
      timeZone: "America/Sao_Paulo",
    }).format(date);
  }

  function parseDate(value) {
    // CURRENT_TIMESTAMP do SQLite é UTC; formulários antigos usam hora de Joinville.
    if (/^\d{4}-\d{2}-\d{2} /.test(value)) return new Date(value.replace(" ", "T") + "Z");
    if (!/(Z|[+-]\d{2}:\d{2})$/.test(value)) return new Date(value + "-03:00");
    return new Date(value);
  }

  function dateTimeInput(value) {
    const date = parseDate(value);
    return new Date(date.getTime() - 3 * 60 * 60 * 1000).toISOString().slice(0, 16);
  }

  function statusLabel(status) {
    return { open: "Aberta", in_review: "Em análise", resolved: "Resolvida" }[status] ?? status;
  }

  function severityLabel(severity) {
    return { low: "Baixa", moderate: "Moderada", high: "Alta", critical: "Crítica" }[severity] ?? severity;
  }

  window.CiviSenseAPI = { ApiError, request, showToast, formatDate, dateTimeInput, statusLabel, severityLabel };

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => navigator.serviceWorker.register("/service-worker.js").catch(() => undefined));
  }
})();
