import { Code2, Database, ExternalLink, Map, ShieldCheck } from "lucide-react";

const principles = [
  {
    icon: ShieldCheck,
    title: "Transparência desde o início",
    text: "Os registros iniciais são cenários fictícios identificados como demonstração. Relatos enviados pela comunidade aparecem separadamente.",
  },
  {
    icon: Database,
    title: "Dados locais e exportáveis",
    text: "Filtros, contagens, histórico e relatório HTML autônomo tornam o recorte consultável mesmo fora da plataforma.",
  },
  {
    icon: Map,
    title: "Recorte territorial claro",
    text: "Bairros e limites seguem referências públicas de Joinville; a plataforma não afirma validação oficial de cada relato.",
  },
];

export function AboutSection() {
  return (
    <section id="sobre" className="border-t border-border bg-surface-muted py-14 md:py-20" aria-labelledby="about-title">
      <div className="app-container">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div>
            <p className="font-data text-xs font-semibold uppercase tracking-[0.16em] text-accent">
              Sobre o projeto
            </p>
            <h2 id="about-title" className="mt-3 text-3xl font-bold tracking-tight md:text-4xl">
              Informação cívica com contexto, não com promessas.
            </h2>
            <p className="mt-5 leading-relaxed text-muted">
              O CiviSense Joinville é uma iniciativa acadêmica e independente para demonstrar como
              relatos urbanos podem ser organizados em um mapa público. Não possui vínculo com a
              Prefeitura de Joinville e não substitui os canais oficiais de atendimento.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href="https://www.joinville.sc.gov.br/servicos/acessar-sistema-de-informacoes-municipais-georreferenciadas-simgeo/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-md border border-border bg-surface px-4 py-2 text-sm font-semibold text-primary transition-colors hover:border-accent hover:text-accent"
              >
                Referência territorial SIMGeo
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href="https://github.com/jjarins/civisense-joinville"
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-11 items-center gap-2 rounded-md border border-border bg-surface px-4 py-2 text-sm font-semibold text-primary transition-colors hover:border-accent hover:text-accent"
              >
                Código-fonte
                <Code2 className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="border-t-2 border-primary">
            {principles.map((principle, index) => {
              const Icon = principle.icon;
              return (
                <article key={principle.title} className="grid gap-4 border-b border-border py-6 sm:grid-cols-[3rem_1fr]">
                  <span className="font-data flex items-center gap-2 text-sm font-bold text-accent">
                    0{index + 1}
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="font-bold leading-snug">{principle.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted">{principle.text}</p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
