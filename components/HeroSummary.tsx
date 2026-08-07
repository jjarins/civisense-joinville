"use client";

import { useLayoutEffect, useRef } from "react";
import { ArrowDown, Map, Plus } from "lucide-react";
import { gsap } from "gsap";

import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { HeroCitySignal } from "@/components/HeroCitySignal";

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
      gsap.from("[data-hero-item]", {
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
      className="hero-grid hero-glow relative border-b border-border py-16 md:py-24 lg:py-28"
      aria-labelledby="hero-title"
    >
      <div className="app-container relative grid items-center gap-12 lg:grid-cols-[minmax(0,1.35fr)_minmax(21rem,0.65fr)] xl:gap-16">
        <div className="max-w-4xl">
          <div data-hero-item>
            <Badge tone="info">Plataforma cívica independente</Badge>
          </div>
          <h1
            id="hero-title"
            data-hero-item
            className="mt-6 max-w-4xl text-[clamp(2.6rem,5.6vw,5.8rem)] font-bold leading-[0.94] tracking-[-0.055em] text-[var(--hero-ink)]"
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
        <HeroCitySignal />
      </div>
    </section>
  );
}
