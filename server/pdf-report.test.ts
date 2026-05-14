import { describe, expect, it } from "vitest";
import { renderReportHtml } from "./pdf-report";
import type { PontoAtencao } from "../shared/analysis";

describe("renderReportHtml", () => {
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

  it("generates valid HTML with all sections and tipo_documento", () => {
    const html = renderReportHtml(
      "Contrato de Locação Residencial",
      "Contrato com riscos moderados.",
      samplePontos,
      sampleClausulas
    );

    expect(html).toContain("<!DOCTYPE html>");
    expect(html).toContain("LexRay");
    expect(html).toContain("Relatório de Auditoria de Risco");
    expect(html).toContain("Tipo de Documento: Contrato de Locação Residencial");
    expect(html).toContain("Resumo Geral da Análise");
    expect(html).toContain("Contrato com riscos moderados.");
    expect(html).toContain("Pontos de Atenção Críticos");
    expect(html).toContain("Cláusulas Faltantes (Omissões)");
  });

  it("renders risk badges with correct CSS classes", () => {
    const html = renderReportHtml("Contrato", "Resumo", samplePontos, []);

    expect(html).toContain("risk-ALTO");
    expect(html).toContain("risk-BAIXO");
    expect(html).toContain("ALTO Risco");
    expect(html).toContain("BAIXO Risco");
  });

  it("renders dynamic category names in pontos de atenção", () => {
    const html = renderReportHtml("Contrato", "Resumo", samplePontos, []);

    expect(html).toContain("Reajuste de Aluguel");
    expect(html).toContain("Garantias Locatícias");
    expect(html).toContain("Índice pode superar a inflação real.");
    expect(html).toContain("Cláusula 5.1 - Reajuste anual pelo IGPM");
    expect(html).toContain("Utilizar IPCA como índice de reajuste.");
  });

  it("renders clausulas faltantes as list items", () => {
    const html = renderReportHtml("Contrato", "Resumo", [], sampleClausulas);

    expect(html).toContain("<li>Cláusula de vistoria do imóvel</li>");
    expect(html).toContain("<li>Cláusula de benfeitorias</li>");
  });

  it("escapes HTML in user content to prevent XSS", () => {
    const maliciousPontos: PontoAtencao[] = [
      {
        categoria_dinamica: '<script>alert("xss")</script>',
        nivel_risco: "ALTO",
        clausula_original: '<img src=x onerror="alert(1)">',
        explicacao_risco: "Normal text & special <chars>",
        sugestao_mercado: 'Quote "test" here',
      },
    ];

    const html = renderReportHtml(
      "Test Doc",
      "Test & <b>bold</b>",
      maliciousPontos,
      ['<script>alert("xss")</script>']
    );

    expect(html).not.toContain("<script>");
    expect(html).toContain("&lt;script&gt;");
    expect(html).toContain("&amp;");
    expect(html).toContain("&lt;b&gt;bold&lt;/b&gt;");
  });

  it("includes OAB disclaimer in footer", () => {
    const html = renderReportHtml("Contrato", "Resumo", [], []);

    expect(html).toContain("OAB");
    expect(html).toContain("não substitui a consulta a um advogado");
  });

  it("applies dark mode styling", () => {
    const html = renderReportHtml("Contrato", "Resumo", [], []);

    expect(html).toContain("background-color: #0f172a");
    expect(html).toContain("background-color: #1e293b");
    expect(html).toContain("color: #f8fafc");
  });
});
