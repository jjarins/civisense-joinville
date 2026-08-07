import Link from "next/link";
import { ArrowLeft, MapPinned } from "lucide-react";

export default function NotFound() {
  return (
    <main className="app-container grid min-h-screen place-items-center py-16">
      <div className="surface-card max-w-xl p-8 text-center md:p-12">
        <MapPinned className="mx-auto h-10 w-10 text-accent" aria-hidden="true" />
        <p className="font-data mt-6 text-sm font-semibold text-accent">ERRO 404</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">Este ponto não está no mapa</h1>
        <p className="mt-4 text-muted">
          O endereço acessado não existe ou foi movido.
        </p>
        <Link
          href="/"
          className="mt-8 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3 font-semibold text-white transition-colors hover:bg-accent-strong"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Voltar ao painel
        </Link>
      </div>
    </main>
  );
}
