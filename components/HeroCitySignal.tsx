import { FileDown, MapPinned, Route } from "lucide-react";

import {
  JOINVILLE_CENTER,
  JOINVILLE_NEIGHBORHOODS,
  OCCURRENCE_CATEGORIES,
} from "@/lib/constants";

const facts = [
  {
    value: String(JOINVILLE_NEIGHBORHOODS.length),
    label: "bairros de referência",
  },
  {
    value: String(OCCURRENCE_CATEGORIES.length),
    label: "categorias",
  },
  {
    value: "HTML",
    label: "relatório offline",
  },
];

export function HeroCitySignal() {
  return (
    <aside
      data-hero-item
      className="hidden rounded-[2rem] border border-border bg-surface/80 p-4 shadow-raised backdrop-blur-xl lg:block"
      aria-label="Recursos do MVP"
    >
      <div className="flex items-center justify-between gap-4 px-2 pb-4">
        <div>
          <p className="font-data text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-accent">
            Recorte demonstrativo
          </p>
          <h2 className="mt-1 text-lg font-bold">Leitura territorial</h2>
        </div>
        <span className="grid h-11 w-11 place-items-center rounded-2xl bg-accent-soft text-accent">
          <MapPinned className="h-5 w-5" aria-hidden="true" />
        </span>
      </div>

      <div className="hero-city-map relative min-h-72 overflow-hidden rounded-2xl border border-border bg-surface-muted">
        <svg
          viewBox="0 0 420 288"
          className="absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          <path
            d="M-20 224C52 188 74 196 120 153C166 110 184 126 224 93C264 60 308 61 444 8"
            fill="none"
            stroke="var(--color-accent)"
            strokeDasharray="7 9"
            strokeLinecap="round"
            strokeWidth="2"
            opacity="0.52"
          />
          <path
            d="M20 32C88 52 95 95 143 111C191 127 223 111 263 145C303 179 339 214 430 236"
            fill="none"
            stroke="var(--color-border)"
            strokeLinecap="round"
            strokeWidth="8"
          />
          <path
            d="M20 32C88 52 95 95 143 111C191 127 223 111 263 145C303 179 339 214 430 236"
            fill="none"
            stroke="var(--color-surface)"
            strokeLinecap="round"
            strokeWidth="4"
          />
          <circle cx="218" cy="128" r="47" fill="none" stroke="var(--color-accent)" opacity="0.18" />
          <circle cx="218" cy="128" r="31" fill="none" stroke="var(--color-accent)" opacity="0.28" />
        </svg>

        <span className="absolute left-[18%] top-[24%] grid h-10 w-10 place-items-center rounded-2xl border-3 border-white bg-[#0c66e4] text-white shadow-lg">
          <span className="font-data text-xs font-bold">AL</span>
        </span>
        <span className="absolute right-[16%] top-[30%] grid h-10 w-10 place-items-center rounded-2xl border-3 border-white bg-[#b45309] text-white shadow-lg">
          <span className="font-data text-xs font-bold">BU</span>
        </span>
        <span className="absolute bottom-[19%] left-[49%] grid h-11 w-11 place-items-center rounded-2xl border-3 border-white bg-[#15803d] text-white shadow-lg">
          <span className="font-data text-xs font-bold">AR</span>
        </span>

        <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-3 rounded-xl border border-border bg-surface/92 px-3 py-2.5 shadow-card backdrop-blur-md">
          <span className="flex items-center gap-2 text-xs font-semibold text-primary">
            <Route className="h-4 w-4 text-accent" aria-hidden="true" />
            Joinville · SC
          </span>
          <span className="font-data text-[0.65rem] text-muted">
            {JOINVILLE_CENTER.latitude.toFixed(4)}, {JOINVILLE_CENTER.longitude.toFixed(4)}
          </span>
        </div>
      </div>

      <dl className="grid grid-cols-3 gap-2 pt-4">
        {facts.map((fact, index) => (
          <div key={fact.label} className="rounded-xl bg-surface-muted p-3">
            <dt className="text-[0.68rem] leading-snug text-muted">{fact.label}</dt>
            <dd className="font-data mt-1 text-lg font-bold text-primary">{fact.value}</dd>
            {index === 2 ? <FileDown className="mt-2 h-4 w-4 text-accent" aria-hidden="true" /> : null}
          </div>
        ))}
      </dl>
    </aside>
  );
}
