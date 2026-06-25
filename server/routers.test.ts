import { describe, expect, it, vi } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

vi.mock("./pdf-extract", () => ({
  extractTextFromPdf: vi.fn().mockResolvedValue("Texto do contrato extraído para teste."),
}));

vi.mock("./llm-analysis", () => ({
  analyzeContract: vi.fn().mockResolvedValue({
    tipo_documento: "Contrato de Locação Residencial",
    resumo_geral: "Contrato com riscos moderados.",
    pontos_atencao: [
      {
        categoria_dinamica: "Reajuste de Aluguel",
        nivel_risco: "ALTO",
        clausula_original: "Cláusula 5.1",
        explicacao_risco: "Índice de reajuste não especificado.",
        sugestao_mercado: "Definir IGPM ou IPCA como índice.",
      },
    ],
    clausulas_faltantes: ["Cláusula de vistoria do imóvel"],
  }),
  computeOverallRisk: vi.fn().mockReturnValue("ALTO"),
  generateNegotiationEmail: vi.fn().mockResolvedValue(
    "Prezado(a),\n\nVenho por meio deste solicitar a revisão das cláusulas...\n\nAtenciosamente,"
  ),
}));

const mockAnalysis = {
  id: 1,
  userId: 1,
  fileName: "contrato-locacao.pdf",
  tipoDocumento: "Contrato de Locação Residencial",
  resumoGeral: "Contrato com riscos moderados.",
  pontosAtencao: [
    {
      categoria_dinamica: "Reajuste de Aluguel",
      nivel_risco: "ALTO",
      clausula_original: "Cláusula 5.1",
      explicacao_risco: "Índice de reajuste não especificado.",
      sugestao_mercado: "Definir IGPM ou IPCA como índice.",
    },
  ],
  clausulasFaltantes: ["Cláusula de vistoria do imóvel"],
  riskScore: "ALTO",
  createdAt: new Date(),
};

vi.mock("./pdf-report", () => ({
  renderReportHtml: vi.fn().mockReturnValue("<html>mock</html>"),
  generatePdfBuffer: vi.fn().mockResolvedValue(Buffer.from("fake-pdf-content")),
}));

vi.mock("./db", () => ({
  createAnalysis: vi.fn().mockResolvedValue({
    id: 1,
    fileName: "contrato-locacao.pdf",
    createdAt: new Date(),
  }),
  getAnalysesByUser: vi.fn().mockResolvedValue([
    {
      id: 1,
      fileName: "contrato-locacao.pdf",
      tipoDocumento: "Contrato de Locação Residencial",
      riskScore: "ALTO",
      createdAt: new Date(),
    },
  ]),
  getAnalysisById: vi.fn().mockImplementation((id: number, userId: number) => {
    if (id === 1 && userId === 1) return Promise.resolve(mockAnalysis);
    return Promise.resolve(null);
  }),
  deleteAnalysis: vi.fn().mockResolvedValue(undefined),
  upsertUser: vi.fn(),
  getUserByOpenId: vi.fn(),
}));

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-user-123",
    email: "test@example.com",
    name: "Test User",
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  return {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
    } as unknown as TrpcContext["res"],
  };
}

function createUnauthContext(): TrpcContext {
  return {
    user: null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: vi.fn(),
    } as unknown as TrpcContext["res"],
  };
}

describe("analysis.analyze (dynamic categories)", () => {
  it("analyzes a PDF and returns structured result with tipo_documento", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const fakeBase64 = Buffer.from("fake pdf content").toString("base64");
    const result = await caller.analysis.analyze({
      fileBase64: fakeBase64,
      fileName: "contrato-locacao.pdf",
    });

    expect(result).toBeDefined();
    expect(result.id).toBe(1);
    expect(result.fileName).toBe("contrato-locacao.pdf");
    expect(result.tipoDocumento).toBe("Contrato de Locação Residencial");
    expect(result.riskScore).toBe("ALTO");
    expect(result.resumoGeral).toBe("Contrato com riscos moderados.");
    expect(result.pontosAtencao).toHaveLength(1);
    expect(result.pontosAtencao[0].categoria_dinamica).toBe("Reajuste de Aluguel");
    expect(result.clausulasFaltantes).toContain("Cláusula de vistoria do imóvel");
  });

  it("rejects unauthenticated users", async () => {
    const ctx = createUnauthContext();
    const caller = appRouter.createCaller(ctx);

    await expect(
      caller.analysis.analyze({
        fileBase64: "dGVzdA==",
        fileName: "test.pdf",
      })
    ).rejects.toThrow();
  });
});

describe("analysis.list (with tipoDocumento)", () => {
  it("returns list of analyses with tipoDocumento for authenticated user", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.analysis.list();

    expect(result).toHaveLength(1);
    expect(result[0].id).toBe(1);
    expect(result[0].fileName).toBe("contrato-locacao.pdf");
    expect(result[0].tipoDocumento).toBe("Contrato de Locação Residencial");
    expect(result[0].riskScore).toBe("ALTO");
  });

  it("rejects unauthenticated users", async () => {
    const ctx = createUnauthContext();
    const caller = appRouter.createCaller(ctx);

    await expect(caller.analysis.list()).rejects.toThrow();
  });
});

describe("analysis.getById (dynamic categories)", () => {
  it("returns analysis detail with dynamic categories", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.analysis.getById({ id: 1 });

    expect(result).toBeDefined();
    expect(result.id).toBe(1);
    expect(result.tipoDocumento).toBe("Contrato de Locação Residencial");
    expect(result.resumoGeral).toBe("Contrato com riscos moderados.");
    expect(result.pontosAtencao).toHaveLength(1);
    expect((result.pontosAtencao as any)[0].categoria_dinamica).toBe("Reajuste de Aluguel");
  });

  it("throws error for non-existent analysis", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    await expect(caller.analysis.getById({ id: 999 })).rejects.toThrow(
      "Análise não encontrada"
    );
  });

  it("rejects unauthenticated users", async () => {
    const ctx = createUnauthContext();
    const caller = appRouter.createCaller(ctx);

    await expect(caller.analysis.getById({ id: 1 })).rejects.toThrow();
  });
});

describe("analysis.delete", () => {
  it("deletes analysis successfully", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.analysis.delete({ id: 1 });

    expect(result).toEqual({ success: true });
  });

  it("rejects unauthenticated users", async () => {
    const ctx = createUnauthContext();
    const caller = appRouter.createCaller(ctx);

    await expect(caller.analysis.delete({ id: 1 })).rejects.toThrow();
  });
});

describe("analysis.generateEmail", () => {
  it("generates negotiation email for valid analysis", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.analysis.generateEmail({ id: 1 });

    expect(result).toBeDefined();
    expect(result.emailText).toBeTruthy();
    expect(typeof result.emailText).toBe("string");
    expect(result.emailText).toContain("Prezado");
  });

  it("throws error for non-existent analysis", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    await expect(caller.analysis.generateEmail({ id: 999 })).rejects.toThrow(
      "Análise não encontrada"
    );
  });

  it("rejects unauthenticated users", async () => {
    const ctx = createUnauthContext();
    const caller = appRouter.createCaller(ctx);

    await expect(caller.analysis.generateEmail({ id: 1 })).rejects.toThrow();
  });
});

describe("analysis.exportPdf (with tipoDocumento)", () => {
  it("generates PDF and returns base64 for valid analysis", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.analysis.exportPdf({ id: 1 });

    expect(result).toBeDefined();
    expect(result.pdfBase64).toBeTruthy();
    expect(typeof result.pdfBase64).toBe("string");
    const decoded = Buffer.from(result.pdfBase64, "base64").toString();
    expect(decoded).toBe("fake-pdf-content");
  });

  it("throws error for non-existent analysis", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    await expect(caller.analysis.exportPdf({ id: 999 })).rejects.toThrow(
      "Análise não encontrada"
    );
  });

  it("rejects unauthenticated users", async () => {
    const ctx = createUnauthContext();
    const caller = appRouter.createCaller(ctx);

    await expect(caller.analysis.exportPdf({ id: 1 })).rejects.toThrow();
  });
});
