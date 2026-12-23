export type ModuleStatus = "available" | "planned";
export type NavEntry = { slug: string; label: string; status: ModuleStatus };
export type NavGroup = { label?: string; entries: NavEntry[] };

const planned = (slug: string, label: string): NavEntry => ({ slug, label, status: "planned" });

export const NAV: NavGroup[] = [
  {
    entries: [
      { slug: "", label: "Central de comando", status: "available" },
      { slug: "projetos", label: "Projetos", status: "available" },
      { slug: "qualidade", label: "Inteligência de qualidade", status: "available" },
    ],
  },
  {
    label: "Inspetor de processos",
    entries: [
      { slug: "processos", label: "Processos", status: "available" },
      { slug: "regras", label: "Regras de negócio", status: "available" },
      { slug: "componentes", label: "Componentes", status: "available" },
      { slug: "grafo", label: "Grafo de dependências", status: "available" },
      { slug: "rastreabilidade", label: "Rastreabilidade", status: "available" },
      { slug: "impacto", label: "Análise de impacto", status: "available" },
    ],
  },
  {
    label: "Central de agentes",
    entries: [
      { slug: "agentes", label: "Catálogo de agentes", status: "available" },
      { slug: "execucoes", label: "Execuções e aprovações", status: "available" },
    ],
  },
  { entries: [{ slug: "configuracoes", label: "Configurações", status: "available" }] },
  {
    label: "Fora do MVP",
    entries: [
      planned("automacao", "Central de automação"),
      planned("laboratorio-ia", "Laboratório de IA"),
      planned("laboratorio-sap", "Laboratório SAP"),
      planned("seguranca", "Segurança e resiliência"),
      planned("carreira", "Planejador de carreira"),
      planned("relatorios", "Relatórios"),
    ],
  },
];

export const STATUS_TAG: Record<Exclude<ModuleStatus, "available">, string> = {
  planned: "Planejado",
};

/** Módulos sem tela pronta: só mostram uma página que diz isso. */
export const PENDING_MODULES = NAV.flatMap((g) => g.entries).filter((e) => e.status !== "available");
