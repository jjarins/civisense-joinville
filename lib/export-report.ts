import {
  getCategoryMeta,
  getKindMeta,
  getSeverityMeta,
  getStatusMeta,
} from "@/lib/format";
import type { OccurrenceFilters, OccurrenceListPayload } from "@/lib/types";

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function formatDateTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "Não informada";
  }
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "America/Sao_Paulo",
  }).format(date);
}

function filterDescription(filters: OccurrenceFilters): string[] {
  const descriptions: string[] = [];
  if (filters.search) descriptions.push(`Busca: “${filters.search}”`);
  if (filters.neighborhood !== "all") descriptions.push(`Bairro: ${filters.neighborhood}`);
  if (filters.kind !== "all") descriptions.push(`Tipo: ${getKindMeta(filters.kind).label}`);
  if (filters.category !== "all") descriptions.push(`Categoria: ${getCategoryMeta(filters.category).label}`);
  if (filters.severity !== "all") descriptions.push(`Gravidade: ${getSeverityMeta(filters.severity).label}`);
  if (filters.status !== "all") descriptions.push(`Status: ${getStatusMeta(filters.status).label}`);
  if (filters.startDate) descriptions.push(`Desde: ${filters.startDate.split("-").reverse().join("/")}`);
  if (filters.endDate) descriptions.push(`Até: ${filters.endDate.split("-").reverse().join("/")}`);
  return descriptions;
}

export function buildStandaloneReport(
  payload: OccurrenceListPayload,
  filters: OccurrenceFilters,
): string {
  const filtersText = filterDescription(filters);
  const rows = payload.occurrences
    .map(
      (occurrence) => `
        <tr>
          <td>${escapeHtml(formatDateTime(occurrence.happenedAt))}</td>
          <td><strong>${escapeHtml(occurrence.title)}</strong><br><span>${escapeHtml(occurrence.description)}</span></td>
          <td>${escapeHtml(getCategoryMeta(occurrence.category).label)}</td>
          <td>${escapeHtml(getKindMeta(occurrence.kind).label)}</td>
          <td>${escapeHtml(getSeverityMeta(occurrence.severity).label)}</td>
          <td>${escapeHtml(getStatusMeta(occurrence.status).label)}</td>
          <td>${escapeHtml(occurrence.neighborhood)}<br><span>${escapeHtml(occurrence.address)}</span></td>
          <td>${occurrence.isDemo ? "Demonstração" : "Comunidade"}</td>
        </tr>`,
    )
    .join("");

  return `<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Relatório CiviSense Joinville</title>
  <style>
    :root { color-scheme: light; font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; color: #0f172a; background: #f8fafc; }
    * { box-sizing: border-box; }
    body { margin: 0; padding: 32px; line-height: 1.5; }
    main { max-width: 1200px; margin: 0 auto; }
    h1 { margin: 0; font-size: 32px; letter-spacing: -0.03em; }
    h2 { margin-top: 32px; font-size: 20px; }
    .eyebrow { margin: 0 0 8px; color: #0369a1; font-size: 12px; font-weight: 700; letter-spacing: .12em; text-transform: uppercase; }
    .muted { color: #475569; }
    .notice { margin: 24px 0; padding: 16px; border: 1px solid #bae6fd; border-radius: 12px; background: #f0f9ff; }
    .filters { display: flex; flex-wrap: wrap; gap: 8px; padding: 0; list-style: none; }
    .filters li { padding: 6px 10px; border: 1px solid #cbd5e1; border-radius: 999px; font-size: 13px; }
    .stats { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; margin: 24px 0; }
    .stat { padding: 16px; border: 1px solid #cbd5e1; border-radius: 12px; background: white; }
    .stat strong { display: block; font-size: 28px; }
    .table-wrap { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; background: white; font-size: 13px; }
    th, td { padding: 12px; border: 1px solid #cbd5e1; text-align: left; vertical-align: top; }
    th { background: #e2e8f0; font-size: 12px; text-transform: uppercase; letter-spacing: .04em; }
    td span { color: #475569; }
    footer { margin-top: 32px; padding-top: 16px; border-top: 1px solid #cbd5e1; color: #475569; font-size: 12px; }
    @media (max-width: 760px) { body { padding: 16px; } .stats { grid-template-columns: repeat(2, 1fr); } }
    @media print { body { padding: 0; background: white; } .notice, .stat { break-inside: avoid; } thead { display: table-header-group; } }
  </style>
</head>
<body>
  <main>
    <p class="eyebrow">CiviSense Joinville · relatório offline</p>
    <h1>Ocorrências urbanas no recorte selecionado</h1>
    <p class="muted">Gerado em ${escapeHtml(formatDateTime(payload.generatedAt))}. Este arquivo é autônomo e não precisa de internet.</p>
    <div class="notice"><strong>Transparência:</strong> o CiviSense é um projeto independente e não substitui canais oficiais. ${payload.summary.demo > 0 ? `${payload.summary.demo} registro(s) deste recorte são cenários fictícios de demonstração.` : "Este recorte não contém cenários demonstrativos."}</div>
    <h2>Filtros aplicados</h2>
    ${filtersText.length > 0 ? `<ul class="filters">${filtersText.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>` : "<p>Nenhum filtro adicional.</p>"}
    <div class="stats">
      <div class="stat"><strong>${payload.summary.total}</strong>Total no recorte</div>
      <div class="stat"><strong>${payload.summary.open}</strong>Abertas</div>
      <div class="stat"><strong>${payload.summary.inReview}</strong>Em análise</div>
      <div class="stat"><strong>${payload.summary.resolved}</strong>Resolvidas</div>
    </div>
    <h2>Registros</h2>
    <div class="table-wrap">
      <table>
        <thead><tr><th>Observada em</th><th>Ocorrência</th><th>Categoria</th><th>Tipo</th><th>Gravidade</th><th>Status</th><th>Local</th><th>Origem</th></tr></thead>
        <tbody>${rows || '<tr><td colspan="8">Nenhuma ocorrência corresponde aos filtros.</td></tr>'}</tbody>
      </table>
    </div>
    <footer>CiviSense Joinville · Projeto acadêmico e colaborativo · Emergências: Defesa Civil 199 / Bombeiros Voluntários 193</footer>
  </main>
</body>
</html>`;
}

export function downloadStandaloneReport(
  payload: OccurrenceListPayload,
  filters: OccurrenceFilters,
): void {
  const html = buildStandaloneReport(payload, filters);
  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  const date = new Date().toISOString().slice(0, 10);
  anchor.href = url;
  anchor.download = `civisense-joinville-${date}.html`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}
