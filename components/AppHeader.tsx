"use client";

import { Menu, Phone, Plus, X } from "lucide-react";
import { useEffect, useState } from "react";

import { LogoMark } from "@/components/LogoMark";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Button, buttonClassName } from "@/components/ui/Button";

interface AppHeaderProps {
  onRegister: () => void;
}

const navigation = [
  { label: "Visão geral", href: "#visao-geral" },
  { label: "Mapa", href: "#mapa" },
  { label: "Ocorrências", href: "#ocorrencias" },
  { label: "Sobre", href: "#sobre" },
];

export function AppHeader({ onRegister }: AppHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  useEffect(() => {
    if (!menuOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [menuOpen]);

  return (
    <>
      <a
        href="#conteudo"
        className="fixed left-4 top-3 z-toast -translate-y-24 rounded-md bg-primary px-4 py-2 font-semibold text-surface transition-transform focus:translate-y-0"
      >
        Pular para o conteúdo
      </a>
      <header className="isolate sticky top-0 z-header border-b border-border bg-canvas">
        <div className="app-container flex min-h-20 items-center justify-between gap-4">
          <a href="#topo" aria-label="CiviSense Joinville — início" onClick={closeMenu}>
            <LogoMark />
          </a>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Navegação principal">
            {navigation.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="border-b-2 border-transparent px-2 py-2 text-sm font-semibold text-muted transition-colors hover:border-accent hover:text-primary"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-1.5">
            <a
              href="tel:199"
              className="hidden min-h-11 items-center gap-2 rounded-md px-3 py-2 text-sm font-semibold text-danger transition-colors hover:bg-danger/10 sm:inline-flex"
              aria-label="Ligar para a Defesa Civil no número 199"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              Emergência 199
            </a>
            <ThemeToggle />
            <Button className="hidden md:inline-flex" onClick={onRegister}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Registrar
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
              aria-expanded={menuOpen}
              aria-controls="menu-mobile"
              onClick={() => setMenuOpen((current) => !current)}
            >
              {menuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </Button>
          </div>
        </div>

        {menuOpen ? (
          <nav id="menu-mobile" className="border-t border-border bg-canvas lg:hidden" aria-label="Navegação mobile">
            <div className="app-container grid py-2">
              {navigation.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={closeMenu}
                  className="border-b border-border px-1 py-3 font-semibold text-primary transition-colors hover:text-accent"
                >
                  {item.label}
                </a>
              ))}
              <a
                href="tel:199"
                onClick={closeMenu}
                className="flex min-h-11 items-center gap-2 border-b border-border px-1 py-3 font-semibold text-danger transition-colors hover:text-critical"
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
                Defesa Civil — 199
              </a>
              <button
                type="button"
                onClick={() => {
                  closeMenu();
                  onRegister();
                }}
                className={buttonClassName({ className: "mt-2 w-full" })}
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Registrar ocorrência
              </button>
            </div>
          </nav>
        ) : null}
      </header>
    </>
  );
}
