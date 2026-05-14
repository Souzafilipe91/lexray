export type RiskLevel = "ALTO" | "MEDIO" | "BAIXO";

export interface PontoAtencao {
  categoria_dinamica: string;
  nivel_risco: RiskLevel;
  clausula_original: string;
  explicacao_risco: string;
  sugestao_mercado: string;
}

export interface AnalysisResult {
  tipo_documento: string;
  resumo_geral: string;
  pontos_atencao: PontoAtencao[];
  clausulas_faltantes: string[];
}

export interface AnalysisRecord {
  id: number;
  fileName: string;
  tipoDocumento: string | null;
  resumoGeral: string | null;
  pontosAtencao: PontoAtencao[] | null;
  clausulasFaltantes: string[] | null;
  riskScore: string | null;
  createdAt: Date;
}
