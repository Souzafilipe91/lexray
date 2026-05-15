import { describe, expect, it } from "vitest";
import { generatePdfBuffer } from "./pdf-report";
import type { PontoAtencao } from "../shared/analysis";

describe("generatePdfBuffer", () => {
  const samplePontos: PontoAtencao[] = [
    {
      categoria_dinamica: "Reajuste de Aluguel",
      nivel_risco: "ALTO",
      clausula_original: "Cláusula 5.1 - Reajuste anual pelo IGPM",
      explicacao_risco: "Índice pode superar a inflação real.",
      sugestao_mercado: "Utilizar IPCA como índice de reajuste.",
    },
    {
      categoria_dinamica: "Garantias Locatícias",
      nivel_risco: "BAIXO",
      clausula_original: "Cláusula 12 - Caução de 3 meses",
      explicacao_risco: "Caução dentro do padrão de mercado.",
      sugestao_mercado: "Nenhuma alteração necessária.",
    },
  ];

  const sampleClausulas = [
    "Cláusula de vistoria do imóvel",
    "Cláusula de benfeitorias",
  ];

  it("returns a non-empty Buffer", async () => {
    const buf = await generatePdfBuffer(
      "Contrato de Locação Residencial",
      "Contrato com riscos moderados.",
      samplePontos,
      sampleClausulas
    );

    expect(buf).toBeInstanceOf(Buffer);
    expect(buf.length).toBeGreaterThan(1000);
  });

  it("generates a valid PDF (starts with %PDF header)", async () => {
    const buf = await generatePdfBuffer(
      "Contrato de Prestação de Serviços",
      "Resumo geral da análise.",
      samplePontos,
      []
    );

    const header = buf.slice(0, 4).toString("ascii");
    expect(header).toBe("%PDF");
  });

  it("generates PDF with empty pontos and clausulas", async () => {
    const buf = await generatePdfBuffer("NDA", "Resumo simples.", [], []);

    expect(buf).toBeInstanceOf(Buffer);
    expect(buf.length).toBeGreaterThan(500);
  });

  it("generates PDF with ALTO, MEDIO, and BAIXO risk items", async () => {
    const mixedPontos: PontoAtencao[] = [
      {
        categoria_dinamica: "Rescisão",
        nivel_risco: "ALTO",
        clausula_original: "Cláusula 10 - Rescisão imediata",
        explicacao_risco: "Permite rescisão sem aviso prévio.",
        sugestao_mercado: "Incluir prazo mínimo de 30 dias.",
      },
      {
        categoria_dinamica: "Foro",
        nivel_risco: "MEDIO",
        clausula_original: "Cláusula 15 - Foro de São Paulo",
        explicacao_risco: "Foro distante pode dificultar acesso à justiça.",
        sugestao_mercado: "Negociar foro da cidade do contratante.",
      },
      {
        categoria_dinamica: "Pagamento",
        nivel_risco: "BAIXO",
        clausula_original: "Cláusula 3 - Pagamento em 30 dias",
        explicacao_risco: "Prazo padrão de mercado.",
        sugestao_mercado: "Nenhuma alteração necessária.",
      },
    ];

    const buf = await generatePdfBuffer(
      "Acordo Judicial",
      "Análise de acordo judicial.",
      mixedPontos,
      ["Cláusula de multa por atraso"]
    );

    expect(buf).toBeInstanceOf(Buffer);
    expect(buf.length).toBeGreaterThan(2000);
  });

  it("handles special characters without throwing", async () => {
    const specialPontos: PontoAtencao[] = [
      {
        categoria_dinamica: "Categoria & Especial <Test>",
        nivel_risco: "ALTO",
        clausula_original: 'Cláusula com "aspas" e \'apóstrofos\'',
        explicacao_risco: "Texto com caracteres: & < > \" '",
        sugestao_mercado: "Sugestão com símbolos: © ® ™",
      },
    ];

    await expect(
      generatePdfBuffer("Contrato Especial", "Resumo & análise.", specialPontos, [])
    ).resolves.toBeInstanceOf(Buffer);
  });
});
