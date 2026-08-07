export const OCCURRENCE_KINDS = [
  {
    value: "urban",
    label: "Urbana",
    pluralLabel: "Urbanas",
    description: "Infraestrutura, mobilidade e serviços urbanos",
    color: "#0369a1",
  },
  {
    value: "climatic",
    label: "Climática",
    pluralLabel: "Climáticas",
    description: "Chuva, alagamento e movimentos de solo",
    color: "#0f766e",
  },
  {
    value: "mixed",
    label: "Mista",
    pluralLabel: "Mistas",
    description: "Impactos ambientais com reflexo na infraestrutura",
    color: "#7c3aed",
  },
] as const;

export const OCCURRENCE_CATEGORIES = [
  { value: "flooding", label: "Alagamento", shortLabel: "Alagamento", kind: "climatic", color: "#0c66e4" },
  { value: "pothole", label: "Buraco na via", shortLabel: "Buraco", kind: "urban", color: "#b45309" },
  { value: "fallen_tree", label: "Árvore caída", shortLabel: "Árvore", kind: "mixed", color: "#15803d" },
  { value: "lighting", label: "Iluminação pública", shortLabel: "Iluminação", kind: "urban", color: "#7c3aed" },
  { value: "road_block", label: "Via interditada", shortLabel: "Interdição", kind: "urban", color: "#be123c" },
  { value: "landslide", label: "Deslizamento", shortLabel: "Deslizamento", kind: "climatic", color: "#9a3412" },
  { value: "other", label: "Outro", shortLabel: "Outro", kind: "mixed", color: "#475569" },
] as const;

export const SEVERITY_LEVELS = [
  { value: "low", label: "Baixa", color: "#15803d", rank: 1 },
  { value: "moderate", label: "Moderada", color: "#b45309", rank: 2 },
  { value: "high", label: "Alta", color: "#b91c1c", rank: 3 },
  { value: "critical", label: "Crítica", color: "#881337", rank: 4 },
] as const;

export const OCCURRENCE_STATUSES = [
  { value: "open", label: "Aberta", color: "#b91c1c" },
  { value: "in_review", label: "Em análise", color: "#b45309" },
  { value: "resolved", label: "Resolvida", color: "#15803d" },
] as const;

export const JOINVILLE_NEIGHBORHOODS = [
  "Adhemar Garcia",
  "América",
  "Anita Garibaldi",
  "Atiradores",
  "Aventureiro",
  "Boa Vista",
  "Boehmerwald",
  "Bom Retiro",
  "Bucarein",
  "Centro",
  "Comasa",
  "Costa e Silva",
  "Dona Francisca",
  "Espinheiros",
  "Fátima",
  "Floresta",
  "Glória",
  "Guanabara",
  "Iririú",
  "Itaum",
  "Itinga",
  "Jardim Iririú",
  "Jardim Paraíso",
  "Jardim Sofia",
  "Jarivatuba",
  "João Costa",
  "Morro do Meio",
  "Nova Brasília",
  "Paranaguamirim",
  "Parque Guarani",
  "Petrópolis",
  "Pirabeiraba",
  "Profipo",
  "Rio Bonito",
  "Saguaçu",
  "Santa Catarina",
  "Santo Antônio",
  "São Marcos",
  "Ulysses Guimarães",
  "Vila Cubatão",
  "Vila Nova",
  "Zona Industrial Norte",
  "Zona Industrial Tupy",
] as const;

export const JOINVILLE_BOUNDS = {
  minLatitude: -26.52,
  maxLatitude: -25.96,
  minLongitude: -49.15,
  maxLongitude: -48.58,
} as const;

export const JOINVILLE_CENTER = {
  latitude: -26.3044,
  longitude: -48.8464,
} as const;

export const CATEGORY_VALUES = OCCURRENCE_CATEGORIES.map((item) => item.value) as [
  (typeof OCCURRENCE_CATEGORIES)[number]["value"],
  ...(typeof OCCURRENCE_CATEGORIES)[number]["value"][],
];

export const KIND_VALUES = OCCURRENCE_KINDS.map((item) => item.value) as [
  (typeof OCCURRENCE_KINDS)[number]["value"],
  ...(typeof OCCURRENCE_KINDS)[number]["value"][],
];

export const SEVERITY_VALUES = SEVERITY_LEVELS.map((item) => item.value) as [
  (typeof SEVERITY_LEVELS)[number]["value"],
  ...(typeof SEVERITY_LEVELS)[number]["value"][],
];

export const STATUS_VALUES = OCCURRENCE_STATUSES.map((item) => item.value) as [
  (typeof OCCURRENCE_STATUSES)[number]["value"],
  ...(typeof OCCURRENCE_STATUSES)[number]["value"][],
];

export const DEFAULT_FILTERS = {
  search: "",
  neighborhood: "all",
  kind: "all",
  category: "all",
  severity: "all",
  status: "all",
  startDate: "",
  endDate: "",
} as const;
