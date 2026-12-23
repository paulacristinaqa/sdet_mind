export type ModuleStatus = "available" | "building" | "planned";
export type NavEntry = { slug: string; label: string; status: ModuleStatus; summary?: string };
export type NavGroup = { label?: string; entries: NavEntry[] };

const building = (slug: string, label: string, summary: string): NavEntry => ({
  slug, label, summary, status: "building",
});
const planned = (slug: string, label: string): NavEntry => ({ slug, label, status: "planned" });

export const NAV: NavGroup[] = [
  {
    entries: [
      { slug: "", label: "Central de comando", status: "available" },
      { slug: "projetos", label: "Projetos", status: "available" },
      building("qualidade", "Inteligência de qualidade", "Matriz de riscos, cobertura, lacunas e estado dos testes."),
    ],
  },
  {
    label: "Inspetor de processos",
    entries: [
      building("processos", "Processos", "Catálogo, cadastro e edição de processos."),
      building("regras", "Regras de negócio", "Catálogo de regras e a trilha de cada uma."),
      building("componentes", "Componentes", "APIs, sistemas, tabelas e eventos citados pelas regras."),
      building("grafo", "Grafo de dependências", "Mapa navegável dos vínculos de um processo."),
      building("rastreabilidade", "Rastreabilidade", "Uma linha por regra, do requisito à evidência."),
      building("impacto", "Análise de impacto", "O que rever quando um componente muda."),
    ],
  },
  {
    label: "Central de agentes",
    entries: [
      building("agentes", "Catálogo de agentes", "Os 15 agentes previstos e o estado de cada um."),
      building("execucoes", "Execuções e aprovações", "Execução de fluxos e revisão das sugestões."),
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
  building: "Em breve",
  planned: "Planejado",
};

/** Módulos sem tela pronta: só mostram uma página que diz isso. */
export const PENDING_MODULES = NAV.flatMap((g) => g.entries).filter((e) => e.status !== "available");
