"use client";

import { AlertTriangle, RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/Button";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="app-container grid min-h-screen place-items-center py-16">
      <div className="surface-card max-w-xl p-8 text-center md:p-12">
        <AlertTriangle className="mx-auto h-10 w-10 text-danger" aria-hidden="true" />
        <h1 className="mt-6 text-3xl font-bold tracking-tight">Não foi possível abrir o painel</h1>
        <p className="mt-4 text-muted">
          A aplicação encontrou um erro inesperado. Seus dados locais não foram apagados.
        </p>
        <Button className="mt-8" onClick={reset}>
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Tentar novamente
        </Button>
      </div>
    </main>
  );
}
