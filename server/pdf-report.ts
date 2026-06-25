import PDFDocument from "pdfkit";
import type { PontoAtencao } from "../shared/analysis";

const COLORS = {
  bg: "#0f172a",
  cardBg: "#1e293b",
  primary: "#3b82f6",
  textLight: "#f8fafc",
  textMuted: "#94a3b8",
  textBody: "#cbd5e1",
  border: "#334155",
  riskAlto: "#ef4444",
  riskMedio: "#f59e0b",
  riskBaixo: "#10b981",
  white: "#ffffff",
};

function getRiskColor(nivel: string): string {
  switch (nivel) {
    case "ALTO":
      return COLORS.riskAlto;
    case "MEDIO":
      return COLORS.riskMedio;
    case "BAIXO":
      return COLORS.riskBaixo;
    default:
      return COLORS.textMuted;
  }
}

function checkPageBreak(doc: PDFKit.PDFDocument, neededHeight: number) {
  if (doc.y + neededHeight > doc.page.height - 60) {
    doc.addPage();
    doc.rect(0, 0, doc.page.width, doc.page.height).fill(COLORS.bg);
    doc.y = 40;
  }
}

export function generatePdfBuffer(
  tipoDocumento: string,
  resumoGeral: string,
  pontosAtencao: PontoAtencao[],
  clausulasFaltantes: string[]
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: "A4",
        margins: { top: 40, bottom: 40, left: 50, right: 50 },
        bufferPages: true,
        info: {
          Title: "Relatório de Auditoria - LexRay",
          Author: "LexRay - Auditoria Inteligente de Contratos",
        },
      });

      const chunks: Buffer[] = [];
      doc.on("data", (chunk: Buffer) => chunks.push(chunk));
      doc.on("end", () => resolve(Buffer.concat(chunks)));
      doc.on("error", reject);

      const pageWidth = doc.page.width;
      const contentWidth = pageWidth - 100;

      // Background
      doc.rect(0, 0, pageWidth, doc.page.height).fill(COLORS.bg);

      // Header
      doc
        .fontSize(22)
        .font("Helvetica-Bold")
        .fillColor(COLORS.primary)
        .text("LexRay", 50, 40);

      doc
        .fontSize(11)
        .font("Helvetica")
        .fillColor(COLORS.textMuted)
        .text("Relatório de Auditoria de Risco", 50, 40, {
          align: "right",
          width: contentWidth,
        });

      // Blue line under header
      doc
        .moveTo(50, 70)
        .lineTo(pageWidth - 50, 70)
        .strokeColor(COLORS.primary)
        .lineWidth(2)
        .stroke();

      doc.y = 85;

      // Document type badge
      doc
        .roundedRect(50, doc.y, contentWidth, 30, 4)
        .fill(COLORS.cardBg);
      doc
        .moveTo(50, doc.y)
        .lineTo(50, doc.y + 30)
        .lineWidth(3)
        .strokeColor(COLORS.primary)
        .stroke();
      doc
        .fontSize(10)
        .font("Helvetica-Bold")
        .fillColor(COLORS.primary)
        .text(`Tipo de Documento: ${tipoDocumento}`, 62, doc.y + 9, {
          width: contentWidth - 20,
        });

      doc.y += 45;

      // Section: Resumo Geral
      checkPageBreak(doc, 120);
      const resumoY = doc.y;
      doc
        .roundedRect(50, resumoY, contentWidth, 20, 4)
        .fill(COLORS.cardBg);
      doc
        .moveTo(50, resumoY)
        .lineTo(50, resumoY + 20)
        .lineWidth(4)
        .strokeColor(COLORS.primary)
        .stroke();
      doc
        .fontSize(13)
        .font("Helvetica-Bold")
        .fillColor(COLORS.primary)
        .text("Resumo Geral da Análise", 62, resumoY + 4);

      doc.y = resumoY + 30;

      doc
        .fontSize(9.5)
        .font("Helvetica")
        .fillColor(COLORS.textBody)
        .text(resumoGeral, 55, doc.y, {
          width: contentWidth - 10,
          lineGap: 3,
        });

      doc.y += 20;

      // Section: Pontos de Atenção
      checkPageBreak(doc, 60);
      const pontosHeaderY = doc.y;
      doc
        .roundedRect(50, pontosHeaderY, contentWidth, 20, 4)
        .fill(COLORS.cardBg);
      doc
        .moveTo(50, pontosHeaderY)
        .lineTo(50, pontosHeaderY + 20)
        .lineWidth(4)
        .strokeColor(COLORS.primary)
        .stroke();
      doc
        .fontSize(13)
        .font("Helvetica-Bold")
        .fillColor(COLORS.primary)
        .text("Pontos de Atenção Críticos", 62, pontosHeaderY + 4);

      doc.y = pontosHeaderY + 30;

      // Render each ponto
      for (const ponto of pontosAtencao) {
        checkPageBreak(doc, 140);

        const riskColor = getRiskColor(ponto.nivel_risco);
        const startY = doc.y;

        // Risk badge
        const badgeText = `${ponto.nivel_risco} RISCO`;
        doc.fontSize(8);
        const badgeWidth = doc.widthOfString(badgeText) + 16;
        doc
          .roundedRect(55, startY, badgeWidth, 16, 3)
          .fill(riskColor);
        doc
          .fontSize(8)
          .font("Helvetica-Bold")
          .fillColor(COLORS.white)
          .text(badgeText, 63, startY + 4);

        // Category
        doc
          .fontSize(8)
          .font("Helvetica-Bold")
          .fillColor(COLORS.textMuted)
          .text(`Categoria: ${ponto.categoria_dinamica}`, 55, startY + 22);

        doc.y = startY + 36;

        // Explanation
        doc
          .fontSize(9)
          .font("Helvetica")
          .fillColor(COLORS.textLight)
          .text(ponto.explicacao_risco, 55, doc.y, {
            width: contentWidth - 15,
            lineGap: 2,
          });

        doc.y += 6;

        // Original clause (italic, darker bg)
        checkPageBreak(doc, 50);
        const clauseStartY = doc.y;
        doc.fontSize(8.5);
        const clauseHeight =
          doc.heightOfString(`"${ponto.clausula_original}"`, {
            width: contentWidth - 30,
          }) + 14;
        doc
          .roundedRect(55, clauseStartY, contentWidth - 15, clauseHeight, 3)
          .fill(COLORS.bg);
        doc
          .fontSize(8.5)
          .font("Helvetica-Oblique")
          .fillColor(COLORS.textMuted)
          .text(`"${ponto.clausula_original}"`, 62, clauseStartY + 7, {
            width: contentWidth - 30,
            lineGap: 2,
          });

        doc.y = clauseStartY + clauseHeight + 6;

        // Suggestion
        checkPageBreak(doc, 30);
        doc
          .fontSize(9)
          .font("Helvetica-Bold")
          .fillColor(COLORS.riskBaixo)
          .text("Sugestão: ", 55, doc.y, { continued: true });
        doc
          .font("Helvetica")
          .fillColor(COLORS.riskBaixo)
          .text(ponto.sugestao_mercado, {
            width: contentWidth - 60,
            lineGap: 2,
          });

        doc.y += 8;

        // Separator line
        doc
          .moveTo(55, doc.y)
          .lineTo(pageWidth - 55, doc.y)
          .strokeColor(COLORS.border)
          .lineWidth(0.5)
          .stroke();

        doc.y += 12;
      }

      // Section: Cláusulas Faltantes
      if (clausulasFaltantes.length > 0) {
        checkPageBreak(doc, 80);
        const faltantesY = doc.y;
        doc
          .roundedRect(50, faltantesY, contentWidth, 20, 4)
          .fill(COLORS.cardBg);
        doc
          .moveTo(50, faltantesY)
          .lineTo(50, faltantesY + 20)
          .lineWidth(4)
          .strokeColor(COLORS.primary)
          .stroke();
        doc
          .fontSize(13)
          .font("Helvetica-Bold")
          .fillColor(COLORS.primary)
          .text("Cláusulas Faltantes (Omissões)", 62, faltantesY + 4);

        doc.y = faltantesY + 30;

        for (const clausula of clausulasFaltantes) {
          checkPageBreak(doc, 25);
          doc
            .fontSize(9)
            .font("Helvetica")
            .fillColor(COLORS.riskMedio)
            .text("•  ", 60, doc.y, { continued: true });
          doc.fillColor(COLORS.textBody).text(clausula, {
            width: contentWidth - 25,
            lineGap: 2,
          });
          doc.y += 4;
        }
      }

      // Footer / Disclaimer
      checkPageBreak(doc, 50);
      doc.y += 20;
      doc
        .moveTo(50, doc.y)
        .lineTo(pageWidth - 50, doc.y)
        .strokeColor(COLORS.border)
        .lineWidth(0.5)
        .stroke();
      doc.y += 10;

      doc
        .fontSize(7)
        .font("Helvetica")
        .fillColor(COLORS.textMuted)
        .text(
          "Este documento é uma análise técnica gerada por inteligência artificial (LexRay) para fins de suporte à decisão de negócios e não substitui a consulta a um advogado devidamente registrado na OAB.",
          50,
          doc.y,
          { width: contentWidth, align: "center", lineGap: 2 }
        );

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
}

export function renderReportHtml(
  tipoDocumento: string,
  resumoGeral: string,
  pontosAtencao: PontoAtencao[],
  clausulasFaltantes: string[]
): string {
  return JSON.stringify({ tipoDocumento, resumoGeral, pontosAtencao, clausulasFaltantes });
}
