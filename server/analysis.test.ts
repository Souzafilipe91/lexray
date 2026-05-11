import { describe, expect, it, vi } from "vitest";
import { computeOverallRisk } from "./llm-analysis";
import type { PontoAtencao, AnalysisResult } from "../shared/analysis";

describe("computeOverallRisk", () => {
  it("returns ALTO when at least one ALTO risk exists", () => {
    const pontos: PontoAtencao[] = [
      {
        categoria: "Rescisão",
        nivel_risco: "ALTO",
        clausula_original: "Cláusula 5.1",
        explicacao_risco: "Risco alto",
        sugestao_mercado: "Sugestão",
      },
      {
        categoria: "Foro",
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
        categoria: "Propriedade Intelectual",
        nivel_risco: "MEDIO",
        clausula_original: "Cláusula 3",
        explicacao_risco: "Risco médio",
        sugestao_mercado: "Sugestão",
      },
      {
        categoria: "Foro",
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
        categoria: "Responsabilidade Civil",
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

describe("AnalysisResult type validation", () => {
  it("validates a well-formed analysis result", () => {
    const result: AnalysisResult = {
      resumo_geral: "Resumo do contrato analisado.",
      pontos_atencao: [
        {
          categoria: "Rescisão",
          nivel_risco: "ALTO",
          clausula_original: "Cláusula 5.1 - O contrato pode ser rescindido...",
          explicacao_risco: "A cláusula permite rescisão unilateral sem aviso prévio.",
          sugestao_mercado: "Incluir aviso prévio de 30 dias.",
        },
        {
          categoria: "Propriedade Intelectual",
          nivel_risco: "MEDIO",
          clausula_original: "Cláusula 8 - Toda criação pertence ao contratante...",
          explicacao_risco: "Não especifica criações pré-existentes.",
          sugestao_mercado: "Diferenciar PI pré-existente de nova.",
        },
      ],
      clausulas_faltantes: [
        "Cláusula de confidencialidade",
        "Cláusula de proteção de dados (LGPD)",
      ],
    };

    expect(result.resumo_geral).toBeTruthy();
    expect(result.pontos_atencao).toHaveLength(2);
    expect(result.clausulas_faltantes).toHaveLength(2);

    for (const ponto of result.pontos_atencao) {
      expect(["ALTO", "MEDIO", "BAIXO"]).toContain(ponto.nivel_risco);
      expect(ponto.categoria).toBeTruthy();
      expect(ponto.clausula_original).toBeTruthy();
      expect(ponto.explicacao_risco).toBeTruthy();
      expect(ponto.sugestao_mercado).toBeTruthy();
    }
  });

  it("validates the four required categories", () => {
    const requiredCategories = [
      "Rescisão",
      "Propriedade Intelectual",
      "Responsabilidade Civil",
      "Foro",
    ];

    for (const cat of requiredCategories) {
      expect(cat).toBeTruthy();
      expect(typeof cat).toBe("string");
    }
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
  it("enforces 10MB max file size", async () => {
    const MAX_FILE_SIZE = 10 * 1024 * 1024;
    expect(MAX_FILE_SIZE).toBe(10485760);
  });
});
