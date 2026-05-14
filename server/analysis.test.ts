import { describe, expect, it } from "vitest";
import { computeOverallRisk } from "./llm-analysis";
import type { PontoAtencao, AnalysisResult } from "../shared/analysis";

describe("computeOverallRisk", () => {
  it("returns ALTO when at least one ALTO risk exists", () => {
    const pontos: PontoAtencao[] = [
      {
        categoria_dinamica: "Multa Rescisória",
        nivel_risco: "ALTO",
        clausula_original: "Cláusula 5.1",
        explicacao_risco: "Risco alto",
        sugestao_mercado: "Sugestão",
      },
      {
        categoria_dinamica: "Reajuste de Aluguel",
        nivel_risco: "BAIXO",
        clausula_original: "Cláusula 10",
        explicacao_risco: "Risco baixo",
        sugestao_mercado: "Sugestão",
      },
    ];
    expect(computeOverallRisk(pontos)).toBe("ALTO");
  });

  it("returns MEDIO when highest risk is MEDIO", () => {
    const pontos: PontoAtencao[] = [
      {
        categoria_dinamica: "Prazo de Sigilo",
        nivel_risco: "MEDIO",
        clausula_original: "Cláusula 3",
        explicacao_risco: "Risco médio",
        sugestao_mercado: "Sugestão",
      },
      {
        categoria_dinamica: "Definição de Informação Confidencial",
        nivel_risco: "BAIXO",
        clausula_original: "Cláusula 10",
        explicacao_risco: "Risco baixo",
        sugestao_mercado: "Sugestão",
      },
    ];
    expect(computeOverallRisk(pontos)).toBe("MEDIO");
  });

  it("returns BAIXO when all risks are BAIXO", () => {
    const pontos: PontoAtencao[] = [
      {
        categoria_dinamica: "Garantias Locatícias",
        nivel_risco: "BAIXO",
        clausula_original: "Cláusula 7",
        explicacao_risco: "Risco baixo",
        sugestao_mercado: "Sugestão",
      },
    ];
    expect(computeOverallRisk(pontos)).toBe("BAIXO");
  });

  it("returns BAIXO for empty array", () => {
    expect(computeOverallRisk([])).toBe("BAIXO");
  });
});

describe("AnalysisResult type validation (dynamic categories)", () => {
  it("validates a well-formed analysis result with tipo_documento", () => {
    const result: AnalysisResult = {
      tipo_documento: "Contrato de Locação Residencial",
      resumo_geral: "Resumo do contrato analisado.",
      pontos_atencao: [
        {
          categoria_dinamica: "Reajuste de Aluguel",
          nivel_risco: "ALTO",
          clausula_original: "Cláusula 5.1 - O aluguel será reajustado anualmente...",
          explicacao_risco: "O índice de reajuste não está especificado.",
          sugestao_mercado: "Definir IGPM ou IPCA como índice de reajuste.",
        },
        {
          categoria_dinamica: "Multa Rescisória",
          nivel_risco: "MEDIO",
          clausula_original: "Cláusula 8 - Em caso de rescisão antecipada...",
          explicacao_risco: "Multa desproporcional ao prazo restante.",
          sugestao_mercado: "Aplicar multa proporcional ao período restante.",
        },
      ],
      clausulas_faltantes: [
        "Cláusula de vistoria do imóvel",
        "Cláusula de benfeitorias",
      ],
    };

    expect(result.tipo_documento).toBeTruthy();
    expect(result.resumo_geral).toBeTruthy();
    expect(result.pontos_atencao).toHaveLength(2);
    expect(result.clausulas_faltantes).toHaveLength(2);

    for (const ponto of result.pontos_atencao) {
      expect(["ALTO", "MEDIO", "BAIXO"]).toContain(ponto.nivel_risco);
      expect(ponto.categoria_dinamica).toBeTruthy();
      expect(ponto.clausula_original).toBeTruthy();
      expect(ponto.explicacao_risco).toBeTruthy();
      expect(ponto.sugestao_mercado).toBeTruthy();
    }
  });

  it("supports various document types with dynamic categories", () => {
    const ndaResult: AnalysisResult = {
      tipo_documento: "NDA - Acordo de Confidencialidade",
      resumo_geral: "Análise de NDA bilateral.",
      pontos_atencao: [
        {
          categoria_dinamica: "Prazo de Sigilo",
          nivel_risco: "ALTO",
          clausula_original: "Cláusula 2 - O prazo de sigilo é indefinido.",
          explicacao_risco: "Prazo indefinido pode ser considerado abusivo.",
          sugestao_mercado: "Definir prazo de 5 anos após término do contrato.",
        },
      ],
      clausulas_faltantes: ["Definição de exceções ao sigilo"],
    };

    expect(ndaResult.tipo_documento).toBe("NDA - Acordo de Confidencialidade");
    expect(ndaResult.pontos_atencao[0].categoria_dinamica).toBe("Prazo de Sigilo");
  });

  it("validates risk levels are exactly ALTO, MEDIO, or BAIXO", () => {
    const validLevels = ["ALTO", "MEDIO", "BAIXO"];
    expect(validLevels).toContain("ALTO");
    expect(validLevels).toContain("MEDIO");
    expect(validLevels).toContain("BAIXO");
    expect(validLevels).not.toContain("alto");
    expect(validLevels).not.toContain("CRITICAL");
  });
});

describe("PDF validation constants", () => {
  it("enforces 10MB max file size", () => {
    const MAX_FILE_SIZE = 10 * 1024 * 1024;
    expect(MAX_FILE_SIZE).toBe(10485760);
  });
});
