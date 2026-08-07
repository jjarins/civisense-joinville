"use client";

import { useLayoutEffect, useRef } from "react";
import { ArrowDown, FileDown, Map, Plus } from "lucide-react";
import { gsap } from "gsap";

import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { JOINVILLE_NEIGHBORHOODS, OCCURRENCE_CATEGORIES } from "@/lib/constants";

interface HeroSummaryProps {
  onRegister: () => void;
  onExplore: () => void;
}

export function HeroSummary({ onRegister, onExplore }: HeroSummaryProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const context = gsap.context(() => {
      gsap.from("[data-hero-item]:not(#hero-title)", {
        opacity: 0,
        y: 24,
        duration: 0.62,
        stagger: 0.08,
        ease: "power3.out",
      });
    }, sectionRef);

    return () => context.revert();
  }, []);

  return (
    <section
      id="topo"
      ref={sectionRef}
      className="relative border-b border-border py-16 md:py-24 lg:py-28"
      aria-labelledby="hero-title"
    >
      <div className="app-container relative grid items-end gap-12 lg:grid-cols-[minmax(0,1.45fr)_minmax(18rem,0.55fr)] xl:gap-24">
        <div className="max-w-4xl">
          <div data-hero-item>
            <Badge tone="info">Plataforma cívica independente</Badge>
          </div>
          <h1
            id="hero-title"
            data-hero-item
            className="mt-6 max-w-4xl font-display text-[clamp(3rem,6vw,6.5rem)] font-medium leading-[0.91] tracking-[-0.045em] text-primary"
          >
            Joinville, vista por quem vive a cidade.
          </h1>
          <p data-hero-item className="mt-7 max-w-2xl text-lg leading-relaxed text-muted md:text-xl">
            Registre problemas urbanos, acompanhe áreas de atenção e transforme relatos
            dispersos em um histórico útil para todos.
          </p>
          <div data-hero-item className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button size="lg" onClick={onRegister}>
              <Plus className="h-5 w-5" aria-hidden="true" />
              Registrar ocorrência
            </Button>
            <Button size="lg" variant="secondary" onClick={onExplore}>
              <Map className="h-5 w-5" aria-hidden="true" />
              Explorar o mapa
            </Button>
          </div>
          <button
            type="button"
            onClick={onExplore}
            className="mt-8 inline-flex min-h-11 items-center gap-2 rounded-lg text-sm font-semibold text-muted transition-colors hover:text-accent md:mt-10"
            data-hero-item
          >
            <ArrowDown className="h-4 w-4" aria-hidden="true" />
            Ver situação demonstrativa
          </button>
        </div>
        <aside data-hero-item className="border-t-2 border-primary lg:mb-1" aria-label="Recursos do projeto">
          <p className="font-data py-4 text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-accent">
            Recorte demonstrativo
          </p>
          <dl>
            <div className="grid grid-cols-[5rem_1fr] items-baseline gap-4 border-t border-border py-4">
              <dd className="font-data text-3xl font-bold">{JOINVILLE_NEIGHBORHOODS.length}</dd>
              <dt className="text-sm text-muted">bairros de referência</dt>
            </div>
            <div className="grid grid-cols-[5rem_1fr] items-baseline gap-4 border-t border-border py-4">
              <dd className="font-data text-3xl font-bold">{OCCURRENCE_CATEGORIES.length}</dd>
              <dt className="text-sm text-muted">categorias urbanas e climáticas</dt>
            </div>
            <div className="grid grid-cols-[5rem_1fr] items-center gap-4 border-y border-border py-4">
              <dd className="font-data text-base font-bold">HTML</dd>
              <dt className="flex items-center gap-2 text-sm text-muted">
                <FileDown className="h-4 w-4 text-accent" aria-hidden="true" /> relatório offline
              </dt>
            </div>
          </dl>
        </aside>
      </div>
    </section>
  );
}
