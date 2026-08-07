import { Code2, Phone } from "lucide-react";

import { LogoMark } from "@/components/LogoMark";

export function AppFooter() {
  return (
    <footer className="border-t border-border bg-surface py-10">
      <div className="app-container grid gap-8 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <LogoMark />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">
            Projeto independente e colaborativo. Não representa órgãos públicos e não substitui
            canais oficiais.
          </p>
        </div>
        <div>
          <h2 className="text-sm font-bold">Em uma emergência</h2>
          <div className="mt-3 grid gap-2 text-sm">
            <a className="inline-flex items-center gap-2 text-danger hover:underline" href="tel:199">
              <Phone className="h-4 w-4" aria-hidden="true" />
              Defesa Civil — 199
            </a>
            <a className="inline-flex items-center gap-2 text-danger hover:underline" href="tel:193">
              <Phone className="h-4 w-4" aria-hidden="true" />
              Bombeiros Voluntários — 193
            </a>
          </div>
        </div>
        <div>
          <h2 className="text-sm font-bold">Projeto aberto</h2>
          <a
            href="https://github.com/jjarins/civisense-joinville"
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-accent hover:underline"
          >
            <Code2 className="h-4 w-4" aria-hidden="true" />
            Ver código no GitHub
          </a>
        </div>
      </div>
      <div className="app-container mt-8 border-t border-border pt-6 text-xs text-muted">
        © {new Date().getFullYear()} CiviSense Joinville · Licença MIT · Dados iniciais demonstrativos
      </div>
    </footer>
  );
}
