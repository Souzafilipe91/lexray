import { describe, expect, it } from "vitest";
import { renderReportHtml } from "./pdf-report";
import type { PontoAtencao } from "../shared/analysis";

describe("renderReportHtml", () => {
  const samplePontos: PontoAtencao[] = [
    {
      categoria: "Rescisão",
      nivel_risco: "ALTO",
      clausula_original: "Cláusula 5.1 - Rescisão unilateral",
      explicacao_risco: "Permite rescisão sem aviso prévio.",
      sugestao_mercado: "Incluir aviso prévio de 30 dias.",
    },
    {
      categoria: "Foro",
      nivel_risco: "BAIXO",
      clausula_original: "Cláusula 12 - Foro de São Paulo",
      explicacao_risco: "Foro adequado.",
      sugestao_mercado: "Nenhuma alteração necessária.",
    },
  ];

  const sampleClausulas = [
    "Cláusula de confidencialidade",
    "Cláusula de proteção de dados (LGPD)",
  ];

  it("generates valid HTML with all sections", () => {
    const html = renderReportHtml(
      "Contrato com riscos moderados.",
      samplePontos,
      sampleClausulas
    );

    expect(html).toContain("<!DOCTYPE html>");
    expect(html).toContain("LexRay");
    expect(html).toContain("Relatório de Auditoria de Risco");
    expect(html).toContain("Resumo Geral da Análise");
    expect(html).toContain("Contrato com riscos moderados.");
    expect(html).toContain("Pontos de Atenção Críticos");
    expect(html).toContain("Cláusulas Faltantes (Omissões)");
  });

  it("renders risk badges with correct CSS classes", () => {
    const html = renderReportHtml("Resumo", samplePontos, []);

    expect(html).toContain("risk-ALTO");
    expect(html).toContain("risk-BAIXO");
    expect(html).toContain("ALTO Risco");
    expect(html).toContain("BAIXO Risco");
  });

  it("renders all pontos de atenção fields", () => {
    const html = renderReportHtml("Resumo", samplePontos, []);

    expect(html).toContain("Rescisão");
    expect(html).toContain("Permite rescisão sem aviso prévio.");
    expect(html).toContain("Cláusula 5.1 - Rescisão unilateral");
    expect(html).toContain("Incluir aviso prévio de 30 dias.");
  });

  it("renders clausulas faltantes as list items", () => {
    const html = renderReportHtml("Resumo", [], sampleClausulas);

    expect(html).toContain("<li>Cláusula de confidencialidade</li>");
    expect(html).toContain(
      "<li>Cláusula de proteção de dados (LGPD)</li>"
    );
  });

  it("escapes HTML in user content to prevent XSS", () => {
    const maliciousPontos: PontoAtencao[] = [
      {
        categoria: '<script>alert("xss")</script>',
        nivel_risco: "ALTO",
        clausula_original: '<img src=x onerror="alert(1)">',
        explicacao_risco: "Normal text & special <chars>",
        sugestao_mercado: 'Quote "test" here',
      },
    ];

    const html = renderReportHtml("Test & <b>bold</b>", maliciousPontos, [
      '<script>alert("xss")</script>',
    ]);

    expect(html).not.toContain("<script>");
    expect(html).toContain("&lt;script&gt;");
    expect(html).toContain("&amp;");
    expect(html).toContain("&lt;b&gt;bold&lt;/b&gt;");
  });

  it("includes OAB disclaimer in footer", () => {
    const html = renderReportHtml("Resumo", [], []);

    expect(html).toContain("OAB");
    expect(html).toContain(
      "não substitui a consulta a um advogado"
    );
  });

  it("applies dark mode styling", () => {
    const html = renderReportHtml("Resumo", [], []);

    expect(html).toContain("background-color: #0f172a");
    expect(html).toContain("background-color: #1e293b");
    expect(html).toContain("color: #f8fafc");
  });
});
