import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import { extractTextFromPdf } from "./pdf-extract";
import { analyzeContract, computeOverallRisk } from "./llm-analysis";
import {
  createAnalysis,
  getAnalysesByUser,
  getAnalysisById,
  deleteAnalysis,
  deleteAllUserData,
} from "./db";
import { generatePdfBuffer } from "./pdf-report";
import { generateNegotiationEmail } from "./llm-analysis";
import type { PontoAtencao } from "../shared/analysis";

export const appRouter = router({
  system: systemRouter,

  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
    deleteAccount: protectedProcedure.mutation(async ({ ctx }) => {
      await deleteAllUserData(ctx.user.id);
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  analysis: router({
    analyze: protectedProcedure
      .input(
        z.object({
          fileBase64: z.string(),
          fileName: z.string(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const buffer = Buffer.from(input.fileBase64, "base64");

        const contractText = await extractTextFromPdf(buffer);

        const result = await analyzeContract(contractText);

        const overallRisk = computeOverallRisk(result.pontos_atencao);

        const saved = await createAnalysis({
          userId: ctx.user.id,
          fileName: input.fileName,
          tipoDocumento: result.tipo_documento,
          resumoGeral: result.resumo_geral,
          pontosAtencao: result.pontos_atencao,
          clausulasFaltantes: result.clausulas_faltantes,
          riskScore: overallRisk,
        });

        return {
          id: saved.id,
          fileName: saved.fileName,
          tipoDocumento: result.tipo_documento,
          resumoGeral: result.resumo_geral,
          pontosAtencao: result.pontos_atencao,
          clausulasFaltantes: result.clausulas_faltantes,
          riskScore: overallRisk,
          createdAt: saved.createdAt,
        };
      }),

    list: protectedProcedure.query(async ({ ctx }) => {
      return getAnalysesByUser(ctx.user.id);
    }),

    getById: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ ctx, input }) => {
        const record = await getAnalysisById(input.id, ctx.user.id);
        if (!record) {
          throw new Error("Análise não encontrada");
        }
        return record;
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await deleteAnalysis(input.id, ctx.user.id);
        return { success: true };
      }),

    generateEmail: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const record = await getAnalysisById(input.id, ctx.user.id);
        if (!record) {
          throw new Error("Análise não encontrada");
        }

        const pontos = (record.pontosAtencao as PontoAtencao[]) || [];
        const clausulasFaltantes = (record.clausulasFaltantes as string[]) || [];
        const tipoDocumento = record.tipoDocumento || "Contrato";

        const emailText = await generateNegotiationEmail(
          tipoDocumento,
          pontos,
          clausulasFaltantes
        );

        return { emailText };
      }),

    exportPdf: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const record = await getAnalysisById(input.id, ctx.user.id);
        if (!record) {
          throw new Error("Análise não encontrada");
        }

        const pdfBuffer = await generatePdfBuffer(
          record.tipoDocumento || "Contrato",
          record.resumoGeral || "",
          (record.pontosAtencao as PontoAtencao[]) || [],
          (record.clausulasFaltantes as string[]) || []
        );
        return { pdfBase64: pdfBuffer.toString("base64") };
      }),
  }),
});

export type AppRouter = typeof appRouter;
