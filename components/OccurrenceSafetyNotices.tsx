import { AlertTriangle } from "lucide-react";

export function EmergencyNotice() {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-warning/30 bg-warning/10 p-4 text-sm text-warning">
      <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
      <p>
        Este formulário não é um canal de emergência. Em risco imediato, ligue para a Defesa
        Civil no <a href="tel:199" className="font-bold underline">199</a> ou para os Bombeiros
        Voluntários no <a href="tel:193" className="font-bold underline">193</a>.
      </p>
    </div>
  );
}

export function PrivacyNotice() {
  return (
    <div className="rounded-2xl border border-border bg-surface-muted p-4 text-sm text-muted">
      <strong className="text-primary">Privacidade:</strong> não informe nomes de terceiros,
      placas, documentos ou outros dados pessoais. A localização pode ser aproximada.
    </div>
  );
}
