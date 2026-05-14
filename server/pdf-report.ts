import type { PontoAtencao } from "../shared/analysis";

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function renderPontoItem(ponto: PontoAtencao): string {
  return `
    <div class="item">
      <span class="risk-badge risk-${escapeHtml(ponto.nivel_risco)}">${escapeHtml(ponto.nivel_risco)} Risco</span>
      <div class="label">Categoria: ${escapeHtml(ponto.categoria_dinamica)}</div>
      <div class="content">${escapeHtml(ponto.explicacao_risco)}</div>
      <div class="original-text">"${escapeHtml(ponto.clausula_original)}"</div>
      <div class="content" style="color: #10b981; margin-top: 5px;"><b>Sugestão:</b> ${escapeHtml(ponto.sugestao_mercado)}</div>
    </div>`;
}

export function renderReportHtml(
  tipoDocumento: string,
  resumoGeral: string,
  pontosAtencao: PontoAtencao[],
  clausulasFaltantes: string[]
): string {
  const pontosHtml = pontosAtencao.map(renderPontoItem).join("\n");
  const clausulasHtml = clausulasFaltantes
    .map((c) => `<li>${escapeHtml(c)}</li>`)
    .join("\n");

  return `<!DOCTYPE html>
<html lang="pt-br">
<head>
    <meta charset="UTF-8">
    <style>
        @page { size: A4; margin: 20mm; background-color: #0f172a; }
        body { font-family: 'Helvetica', 'Arial', sans-serif; color: #f8fafc; line-height: 1.6; background-color: #0f172a; margin: 0; padding: 0; }
        .header { border-bottom: 2px solid #3b82f6; padding-bottom: 10px; margin-bottom: 30px; display: flex; justify-content: space-between; align-items: center; }
        .logo { font-size: 24pt; font-weight: bold; color: #3b82f6; }
        .report-title { font-size: 18pt; text-align: right; color: #94a3b8; }
        .doc-type { font-size: 11pt; color: #60a5fa; margin-bottom: 20px; padding: 8px 12px; background-color: #1e293b; border-radius: 6px; border-left: 3px solid #3b82f6; }
        .section { margin-bottom: 25px; padding: 15px; background-color: #1e293b; border-radius: 8px; }
        h2 { color: #3b82f6; font-size: 14pt; margin-top: 0; border-left: 4px solid #3b82f6; padding-left: 10px; }
        .summary-box { font-size: 11pt; color: #cbd5e1; }
        .risk-badge { display: inline-block; padding: 2px 8px; border-radius: 4px; font-size: 9pt; font-weight: bold; text-transform: uppercase; margin-bottom: 5px; }
        .risk-ALTO { background-color: #ef4444; color: white; }
        .risk-MEDIO { background-color: #f59e0b; color: white; }
        .risk-BAIXO { background-color: #10b981; color: white; }
        .item { margin-bottom: 15px; border-bottom: 1px solid #334155; padding-bottom: 10px; }
        .item:last-child { border-bottom: none; }
        .label { font-weight: bold; color: #94a3b8; font-size: 9pt; }
        .content { font-size: 10pt; color: #f1f5f9; margin-bottom: 5px; }
        .original-text { font-style: italic; background: #0f172a; padding: 8px; border-radius: 4px; font-size: 9pt; color: #94a3b8; margin: 5px 0; }
        .footer { text-align: center; font-size: 8pt; color: #64748b; margin-top: 40px; }
    </style>
</head>
<body>
    <div class="header">
        <div class="logo">LexRay</div>
        <div class="report-title">Relatório de Auditoria de Risco</div>
    </div>

    <div class="doc-type">Tipo de Documento: ${escapeHtml(tipoDocumento)}</div>

    <div class="section">
        <h2>Resumo Geral da Análise</h2>
        <div class="summary-box">${escapeHtml(resumoGeral)}</div>
    </div>

    <div class="section">
        <h2>Pontos de Atenção Críticos</h2>
        ${pontosHtml}
    </div>

    <div class="section">
        <h2>Cláusulas Faltantes (Omissões)</h2>
        <div class="summary-box">
            <ul>
                ${clausulasHtml}
            </ul>
        </div>
    </div>

    <div class="footer">
        Este documento é uma análise técnica gerada por inteligência artificial (LexRay) para fins de suporte à decisão de negócios e não substitui a consulta a um advogado devidamente registrado na OAB.
    </div>
</body>
</html>`;
}

export async function generatePdfBuffer(html: string): Promise<Buffer> {
  const puppeteer = await import("puppeteer");
  const browser = await puppeteer.default.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: "domcontentloaded" });
    const pdfUint8 = await page.pdf({
      format: "A4",
      margin: { top: "20mm", right: "20mm", bottom: "20mm", left: "20mm" },
      printBackground: true,
    });
    return Buffer.from(pdfUint8);
  } finally {
    await browser.close();
  }
}
