import Navbar from "@/components/Navbar";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Shield,
  AlertTriangle,
  CheckCircle,
  ArrowLeft,
  FileText,
  Loader2,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  Download,
  Tag,
  Mail,
  Copy,
  Check,
} from "lucide-react";
import { toast } from "sonner";
import { useParams, useLocation } from "wouter";
import { useState, useMemo } from "react";
import type { PontoAtencao, RiskLevel } from "@shared/../shared/analysis";

const riskConfig: Record<
  RiskLevel,
  { color: string; bg: string; border: string; label: string; icon: typeof AlertTriangle }
> = {
  ALTO: {
    color: "text-red-400",
    bg: "bg-red-500/10",
    border: "border-red-500/30",
    label: "Alto Risco",
    icon: AlertTriangle,
  },
  MEDIO: {
    color: "text-amber-400",
    bg: "bg-amber-500/10",
    border: "border-amber-500/30",
    label: "Médio Risco",
    icon: AlertCircle,
  },
  BAIXO: {
    color: "text-emerald-400",
    bg: "bg-emerald-500/10",
    border: "border-emerald-500/30",
    label: "Baixo Risco",
    icon: CheckCircle,
  },
};

function RiskBadge({ level }: { level: RiskLevel }) {
  const config = riskConfig[level] || riskConfig.BAIXO;
  const Icon = config.icon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${config.bg} ${config.color} ${config.border} border`}
    >
      <Icon className="h-3.5 w-3.5" />
      {config.label}
    </span>
  );
}

function PontoCard({ ponto }: { ponto: PontoAtencao }) {
  const [expanded, setExpanded] = useState(false);
  const config = riskConfig[ponto.nivel_risco] || riskConfig.BAIXO;

  return (
    <Card className={`${config.border} border`}>
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-medium text-muted-foreground bg-muted px-2 py-0.5 rounded">
              {ponto.categoria_dinamica}
            </span>
            <RiskBadge level={ponto.nivel_risco} />
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setExpanded(!expanded)}
            className="shrink-0"
          >
            {expanded ? (
              <ChevronUp className="h-4 w-4" />
            ) : (
              <ChevronDown className="h-4 w-4" />
            )}
          </Button>
        </div>

        <p className="text-sm text-foreground leading-relaxed mb-2">
          {ponto.explicacao_risco}
        </p>

        {expanded && (
          <div className="mt-4 space-y-4">
            <div className="rounded-lg bg-muted/50 p-4">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">
                Cláusula Original
              </p>
              <p className="text-sm text-foreground italic leading-relaxed">
                "{ponto.clausula_original}"
              </p>
            </div>
            <div className="rounded-lg bg-primary/5 border border-primary/10 p-4">
              <p className="text-xs font-medium text-primary uppercase tracking-wider mb-2">
                Sugestão de Mercado
              </p>
              <p className="text-sm text-foreground leading-relaxed">
                {ponto.sugestao_mercado}
              </p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function Dashboard() {
  const params = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const id = parseInt(params.id || "0");

  const [emailModalOpen, setEmailModalOpen] = useState(false);
  const [generatedEmail, setGeneratedEmail] = useState("");
  const [copied, setCopied] = useState(false);

  const exportPdfMutation = trpc.analysis.exportPdf.useMutation({
    onSuccess: (data) => {
      const byteChars = atob(data.pdfBase64);
      const byteNumbers = new Array(byteChars.length);
      for (let i = 0; i < byteChars.length; i++) {
        byteNumbers[i] = byteChars.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "Relatorio_Auditoria_LexRay.pdf";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success("Relatório PDF exportado com sucesso!");
    },
    onError: () => {
      toast.error("Erro ao gerar o relatório PDF.");
    },
  });

  const generateEmailMutation = trpc.analysis.generateEmail.useMutation({
    onSuccess: (data) => {
      setGeneratedEmail(data.emailText);
      setEmailModalOpen(true);
    },
    onError: () => {
      toast.error("Erro ao gerar o e-mail de negociação.");
    },
  });

  const { data, isLoading, error } = trpc.analysis.getById.useQuery(
    { id },
    { enabled: id > 0 }
  );

  const pontosAtencao = useMemo(() => {
    if (!data?.pontosAtencao) return [];
    return data.pontosAtencao as PontoAtencao[];
  }, [data]);

  const clausulasFaltantes = useMemo(() => {
    if (!data?.clausulasFaltantes) return [];
    return data.clausulasFaltantes as string[];
  }, [data]);

  const groupedByCategory = useMemo(() => {
    const groups: Record<string, PontoAtencao[]> = {};
    for (const p of pontosAtencao) {
      const cat = p.categoria_dinamica || "Outros";
      if (!groups[cat]) groups[cat] = [];
      groups[cat].push(p);
    }
    return groups;
  }, [pontosAtencao]);

  const riskCounts = useMemo(() => {
    return {
      ALTO: pontosAtencao.filter((p) => p.nivel_risco === "ALTO").length,
      MEDIO: pontosAtencao.filter((p) => p.nivel_risco === "MEDIO").length,
      BAIXO: pontosAtencao.filter((p) => p.nivel_risco === "BAIXO").length,
    };
  }, [pontosAtencao]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(generatedEmail);
      setCopied(true);
      toast.success("E-mail copiado para a área de transferência!");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Não foi possível copiar. Selecione o texto manualmente.");
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <Navbar />
        <div className="flex items-center justify-center py-32">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <Navbar />
        <div className="container py-12 text-center">
          <p className="text-muted-foreground">Análise não encontrada.</p>
          <Button
            variant="outline"
            className="mt-4"
            onClick={() => setLocation("/history")}
          >
            Voltar ao Histórico
          </Button>
        </div>
      </div>
    );
  }

  const overallRisk = (data.riskScore as RiskLevel) || "BAIXO";
  const tipoDocumento = (data as any).tipoDocumento as string | null;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />

      <div className="container py-8 max-w-5xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setLocation("/history")}
          >
            <ArrowLeft className="h-4 w-4 mr-1" />
            Voltar
          </Button>
        </div>

        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight mb-1">
              Dashboard de Risco
            </h1>
            <div className="flex items-center gap-2 text-muted-foreground text-sm">
              <FileText className="h-4 w-4" />
              {data.fileName}
            </div>
          </div>
          <RiskBadge level={overallRisk} />
        </div>

        {tipoDocumento && (
          <div className="flex items-center gap-2 mb-8 px-3 py-2 rounded-lg bg-primary/5 border border-primary/10 w-fit">
            <Tag className="h-4 w-4 text-primary" />
            <span className="text-sm text-primary font-medium">
              Tipo identificado: {tipoDocumento}
            </span>
          </div>
        )}

        {/* Risk summary cards */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <Card className="border-red-500/20">
            <CardContent className="py-4 text-center">
              <p className="text-3xl font-bold text-red-400">
                {riskCounts.ALTO}
              </p>
              <p className="text-xs text-muted-foreground mt-1">Alto Risco</p>
            </CardContent>
          </Card>
          <Card className="border-amber-500/20">
            <CardContent className="py-4 text-center">
              <p className="text-3xl font-bold text-amber-400">
                {riskCounts.MEDIO}
              </p>
              <p className="text-xs text-muted-foreground mt-1">Médio Risco</p>
            </CardContent>
          </Card>
          <Card className="border-emerald-500/20">
            <CardContent className="py-4 text-center">
              <p className="text-3xl font-bold text-emerald-400">
                {riskCounts.BAIXO}
              </p>
              <p className="text-xs text-muted-foreground mt-1">Baixo Risco</p>
            </CardContent>
          </Card>
        </div>

        {/* General summary */}
        {data.resumoGeral && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" />
                Resumo Geral
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">
                {data.resumoGeral}
              </p>
            </CardContent>
          </Card>
        )}

        {/* Dynamic category sections */}
        <div className="space-y-8 mb-8">
          {Object.entries(groupedByCategory).map(([category, pontos]) => (
            <div key={category}>
              <div className="flex items-center gap-2 mb-4">
                <Shield className="h-5 w-5 text-primary" />
                <h2 className="text-lg font-semibold">{category}</h2>
                <Badge variant="secondary" className="ml-auto">
                  {pontos.length} {pontos.length === 1 ? "item" : "itens"}
                </Badge>
              </div>
              <div className="space-y-3">
                {pontos.map((ponto, idx) => (
                  <PontoCard key={`${category}-${idx}`} ponto={ponto} />
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Missing clauses */}
        {clausulasFaltantes.length > 0 && (
          <Card className="border-amber-500/20">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-amber-400" />
                Cláusulas Faltantes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {clausulasFaltantes.map((clause, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2 text-sm text-muted-foreground"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-400 mt-2 shrink-0" />
                    {clause}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}

        {/* Action buttons */}
        <div className="mt-8 flex flex-wrap gap-3">
          <Button
            onClick={() => exportPdfMutation.mutate({ id })}
            disabled={exportPdfMutation.isPending}
            className="gap-2"
          >
            {exportPdfMutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            Exportar PDF
          </Button>
          <Button
            variant="secondary"
            onClick={() => generateEmailMutation.mutate({ id })}
            disabled={generateEmailMutation.isPending}
            className="gap-2"
          >
            {generateEmailMutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Mail className="h-4 w-4" />
            )}
            Gerar E-mail de Negociação
          </Button>
          <Button variant="outline" onClick={() => setLocation("/upload")}>
            Nova Auditoria
          </Button>
          <Button variant="outline" onClick={() => setLocation("/history")}>
            Ver Histórico
          </Button>
        </div>
      </div>

      {/* Negotiation Email Modal */}
      <Dialog open={emailModalOpen} onOpenChange={setEmailModalOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Mail className="h-5 w-5 text-primary" />
              E-mail de Negociação
            </DialogTitle>
            <DialogDescription>
              E-mail gerado pela IA para solicitar a alteração das cláusulas
              problemáticas. Revise e personalize antes de enviar.
            </DialogDescription>
          </DialogHeader>
          <div className="flex-1 overflow-y-auto my-4 rounded-lg bg-muted/50 border p-5">
            <pre className="text-sm text-foreground whitespace-pre-wrap font-sans leading-relaxed">
              {generatedEmail}
            </pre>
          </div>
          <DialogFooter className="flex-row gap-2 sm:justify-between">
            <Button
              variant="outline"
              onClick={() => setEmailModalOpen(false)}
            >
              Fechar
            </Button>
            <Button onClick={handleCopyEmail} className="gap-2">
              {copied ? (
                <Check className="h-4 w-4" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
              {copied ? "Copiado!" : "Copiar para Área de Transferência"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
