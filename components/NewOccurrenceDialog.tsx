"use client";

import { useEffect, useState, type FormEvent } from "react";
import { LoaderCircle, Send } from "lucide-react";

import {
  OccurrenceLocationPicker,
  type Coordinates,
} from "@/components/OccurrenceLocationPicker";
import { EmergencyNotice } from "@/components/OccurrenceSafetyNotices";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { FormField, controlClassName } from "@/components/ui/FormField";
import {
  JOINVILLE_BOUNDS,
  JOINVILLE_NEIGHBORHOODS,
  OCCURRENCE_CATEGORIES,
  SEVERITY_LEVELS,
} from "@/lib/constants";
import { getCategoryMeta, getKindMeta, toLocalDateTimeInput } from "@/lib/format";
import {
  createOccurrenceSchema,
  type CreateOccurrenceInput,
} from "@/lib/schema";
import type { OccurrenceDetail } from "@/lib/types";
import { OccurrenceRequestError } from "@/hooks/useOccurrences";

interface NewOccurrenceDialogProps {
  open: boolean;
  onClose: () => void;
  onCreate: (input: CreateOccurrenceInput) => Promise<OccurrenceDetail>;
  onCreated: (occurrence: OccurrenceDetail) => void;
}

interface FormState {
  title: string;
  description: string;
  category: CreateOccurrenceInput["category"];
  severity: CreateOccurrenceInput["severity"];
  neighborhood: string;
  address: string;
  reporterName: string;
  happenedAt: string;
  website: string;
}

const initialForm = (): FormState => ({
  title: "",
  description: "",
  category: "flooding",
  severity: "moderate",
  neighborhood: "",
  address: "",
  reporterName: "",
  happenedAt: toLocalDateTimeInput(),
  website: "",
});

function firstErrors(fields: Record<string, string[] | undefined>): Record<string, string> {
  return Object.fromEntries(
    Object.entries(fields).map(([key, messages]) => [key, messages?.[0]])
      .filter((entry): entry is [string, string] => Boolean(entry[1])),
  );
}

export function NewOccurrenceDialog({
  open,
  onClose,
  onCreate,
  onCreated,
}: NewOccurrenceDialogProps) {
  const [form, setForm] = useState<FormState>(initialForm);
  const [coordinates, setCoordinates] = useState<Coordinates | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLocating, setIsLocating] = useState(false);

  const focusFirstError = () => {
    window.requestAnimationFrame(() => {
      document
        .querySelector<HTMLElement>("[role='dialog'] [aria-invalid='true']")
        ?.focus();
    });
  };

  useEffect(() => {
    if (!open) {
      return;
    }
    setForm(initialForm());
    setCoordinates(null);
    setErrors({});
    setSubmitError(null);
    setIsSubmitting(false);
    setIsLocating(false);
  }, [open]);

  const setField = <Key extends keyof FormState>(key: Key, value: FormState[Key]) => {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  };

  const setLocation = (latitude: number, longitude: number) => {
    setCoordinates({ latitude, longitude });
    setErrors((current) => {
      const next = { ...current };
      delete next.latitude;
      delete next.longitude;
      delete next.location;
      return next;
    });
  };

  const useCurrentLocation = () => {
    if (!("geolocation" in navigator)) {
      setErrors((current) => ({
        ...current,
        location: "Este navegador não oferece acesso à localização.",
      }));
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setIsLocating(false);
        const insideJoinville =
          coords.latitude >= JOINVILLE_BOUNDS.minLatitude &&
          coords.latitude <= JOINVILLE_BOUNDS.maxLatitude &&
          coords.longitude >= JOINVILLE_BOUNDS.minLongitude &&
          coords.longitude <= JOINVILLE_BOUNDS.maxLongitude;

        if (!insideJoinville) {
          setErrors((current) => ({
            ...current,
            location: "Sua localização atual está fora do recorte de Joinville.",
          }));
          return;
        }
        setLocation(coords.latitude, coords.longitude);
      },
      () => {
        setIsLocating(false);
        setErrors((current) => ({
          ...current,
          location: "Não foi possível acessar sua localização. Marque o ponto no mapa.",
        }));
      },
      { enableHighAccuracy: true, timeout: 10_000, maximumAge: 60_000 },
    );
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitError(null);

    const happenedAtDate = new Date(form.happenedAt);
    const candidate = {
      ...form,
      happenedAt:
        form.happenedAt && !Number.isNaN(happenedAtDate.getTime())
          ? happenedAtDate.toISOString()
          : "",
      latitude: coordinates?.latitude ?? Number.NaN,
      longitude: coordinates?.longitude ?? Number.NaN,
    };
    const parsed = createOccurrenceSchema.safeParse(candidate);

    if (!parsed.success) {
      const fieldErrors = firstErrors(parsed.error.flatten().fieldErrors);
      if (!coordinates) {
        fieldErrors.location = "Marque no mapa onde a ocorrência foi observada.";
      }
      setErrors(fieldErrors);
      focusFirstError();
      return;
    }

    setErrors({});
    setIsSubmitting(true);
    try {
      const occurrence = await onCreate(parsed.data);
      onCreated(occurrence);
    } catch (requestError) {
      if (requestError instanceof OccurrenceRequestError && requestError.fields) {
        setErrors(firstErrors(requestError.fields));
        focusFirstError();
      }
      setSubmitError(
        requestError instanceof Error
          ? requestError.message
          : "Não foi possível registrar a ocorrência.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={() => {
        if (!isSubmitting) onClose();
      }}
      title="Registrar ocorrência"
      description="Compartilhe uma observação urbana de forma objetiva e sem dados sensíveis."
      className="md:max-w-5xl"
    >
      <form onSubmit={handleSubmit} noValidate>
        <div className="grid gap-8 p-5 md:p-8 lg:grid-cols-[minmax(0,1fr)_minmax(22rem,0.85fr)]">
          <div className="space-y-5">
            <EmergencyNotice />

            <FormField id="occurrence-title" label="Resumo da ocorrência" required error={errors.title}>
              <input
                id="occurrence-title"
                value={form.title}
                onChange={(event) => setField("title", event.target.value)}
                maxLength={90}
                placeholder="Ex.: Alagamento bloqueando a rua"
                className={controlClassName}
                aria-invalid={Boolean(errors.title)}
                aria-describedby={errors.title ? "occurrence-title-error" : undefined}
                autoFocus
              />
            </FormField>

            <FormField id="occurrence-description" label="Descrição" required error={errors.description} hint={`${form.description.length}/1.000`}>
              <textarea
                id="occurrence-description"
                value={form.description}
                onChange={(event) => setField("description", event.target.value)}
                maxLength={1_000}
                rows={5}
                placeholder="Explique o que aconteceu, o impacto observado e um ponto de referência."
                className={`${controlClassName} min-h-32 resize-y`}
                aria-invalid={Boolean(errors.description)}
                aria-describedby={errors.description ? "occurrence-description-error" : undefined}
              />
            </FormField>

            <div className="grid gap-5 sm:grid-cols-2">
              <FormField
                id="occurrence-category"
                label="Categoria"
                hint={`Tipo: ${getKindMeta(getCategoryMeta(form.category).kind).label}`}
                required
                error={errors.category}
              >
                <select
                  id="occurrence-category"
                  value={form.category}
                  onChange={(event) => setField("category", event.target.value as FormState["category"])}
                  className={controlClassName}
                  aria-invalid={Boolean(errors.category)}
                  aria-describedby={errors.category ? "occurrence-category-error" : undefined}
                >
                  {OCCURRENCE_CATEGORIES.map((category) => (
                    <option key={category.value} value={category.value}>{category.label}</option>
                  ))}
                </select>
              </FormField>

              <FormField id="occurrence-severity" label="Gravidade percebida" required error={errors.severity}>
                <select
                  id="occurrence-severity"
                  value={form.severity}
                  onChange={(event) => setField("severity", event.target.value as FormState["severity"])}
                  className={controlClassName}
                  aria-invalid={Boolean(errors.severity)}
                  aria-describedby={errors.severity ? "occurrence-severity-error" : undefined}
                >
                  {SEVERITY_LEVELS.map((severity) => (
                    <option key={severity.value} value={severity.value}>{severity.label}</option>
                  ))}
                </select>
              </FormField>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <FormField id="occurrence-neighborhood" label="Bairro" required error={errors.neighborhood}>
                <select
                  id="occurrence-neighborhood"
                  value={form.neighborhood}
                  onChange={(event) => setField("neighborhood", event.target.value)}
                  className={controlClassName}
                  aria-invalid={Boolean(errors.neighborhood)}
                  aria-describedby={errors.neighborhood ? "occurrence-neighborhood-error" : undefined}
                >
                  <option value="">Selecione o bairro</option>
                  {JOINVILLE_NEIGHBORHOODS.map((neighborhood) => (
                    <option key={neighborhood} value={neighborhood}>{neighborhood}</option>
                  ))}
                </select>
              </FormField>

              <FormField id="occurrence-date" label="Quando foi observada" required error={errors.happenedAt}>
                <input
                  id="occurrence-date"
                  type="datetime-local"
                  value={form.happenedAt}
                  onChange={(event) => setField("happenedAt", event.target.value)}
                  max={toLocalDateTimeInput()}
                  className={controlClassName}
                  aria-invalid={Boolean(errors.happenedAt)}
                  aria-describedby={errors.happenedAt ? "occurrence-date-error" : undefined}
                />
              </FormField>
            </div>

            <FormField id="occurrence-address" label="Endereço ou referência" required error={errors.address}>
              <input
                id="occurrence-address"
                value={form.address}
                onChange={(event) => setField("address", event.target.value)}
                maxLength={160}
                placeholder="Rua, número aproximado ou ponto conhecido"
                className={controlClassName}
                aria-invalid={Boolean(errors.address)}
                aria-describedby={errors.address ? "occurrence-address-error" : undefined}
              />
            </FormField>

            <FormField id="occurrence-reporter" label="Seu nome" hint="Opcional" error={errors.reporterName}>
              <input
                id="occurrence-reporter"
                value={form.reporterName}
                onChange={(event) => setField("reporterName", event.target.value)}
                maxLength={80}
                placeholder="Se preferir, o relato será anônimo"
                className={controlClassName}
                aria-invalid={Boolean(errors.reporterName)}
                aria-describedby={errors.reporterName ? "occurrence-reporter-error" : undefined}
                autoComplete="name"
              />
            </FormField>

            <div className="absolute -left-[9999px]" aria-hidden="true">
              <label htmlFor="occurrence-website">Website</label>
              <input
                id="occurrence-website"
                tabIndex={-1}
                autoComplete="off"
                value={form.website}
                onChange={(event) => setField("website", event.target.value)}
              />
            </div>
          </div>

          <OccurrenceLocationPicker
            coordinates={coordinates}
            error={errors.location ?? errors.latitude ?? errors.longitude}
            isLocating={isLocating}
            onChange={setLocation}
            onUseCurrentLocation={useCurrentLocation}
          />
        </div>

        {submitError ? (
          <div className="mx-5 mb-5 rounded-2xl border border-danger/30 bg-danger/10 p-4 text-sm text-danger md:mx-8" role="alert">
            <strong>Não foi possível enviar.</strong> {submitError}
          </div>
        ) : null}

        <div className="sticky bottom-0 z-10 flex flex-col-reverse gap-3 border-t border-border bg-surface/95 px-5 py-4 backdrop-blur-md sm:flex-row sm:justify-end md:px-8">
          <Button variant="ghost" onClick={onClose} disabled={isSubmitting}>Cancelar</Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? (
              <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Send className="h-4 w-4" aria-hidden="true" />
            )}
            {isSubmitting ? "Registrando…" : "Registrar ocorrência"}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
