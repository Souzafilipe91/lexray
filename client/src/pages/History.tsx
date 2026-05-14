import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import Navbar from "@/components/Navbar";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  FileText,
  Loader2,
  Trash2,
  ArrowRight,
  History as HistoryIcon,
  Upload,
  AlertTriangle,
  CheckCircle,
  AlertCircle,
} from "lucide-react";
import { useLocation } from "wouter";
import { useEffect } from "react";
import { toast } from "sonner";
import type { RiskLevel } from "@shared/../shared/analysis";

const riskIcons: Record<string, typeof AlertTriangle> = {
  ALTO: AlertTriangle,
  MEDIO: AlertCircle,
  BAIXO: CheckCircle,
};

const riskColors: Record<string, string> = {
  ALTO: "text-red-400",
  MEDIO: "text-amber-400",
  BAIXO: "text-emerald-400",
};

const riskLabels: Record<string, string> = {
  ALTO: "Alto Risco",
  MEDIO: "Médio Risco",
  BAIXO: "Baixo Risco",
};

export default function History() {
  const { loading: authLoading, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const utils = trpc.useUtils();

  const { data: analyses, isLoading } = trpc.analysis.list.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const deleteMutation = trpc.analysis.delete.useMutation({
    onSuccess: () => {
      toast.success("Análise removida.");
      utils.analysis.list.invalidate();
    },
    onError: () => {
      toast.error("Erro ao remover análise.");
    },
  });

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      window.location.href = getLoginUrl();
    }
  }, [authLoading, isAuthenticated]);

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <Navbar />
        <div className="flex items-center justify-center py-32">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />

      <div className="container py-12 max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight mb-1">
              Histórico de Análises
            </h1>
            <p className="text-muted-foreground text-sm">
              {analyses?.length || 0} {(analyses?.length || 0) === 1 ? "análise" : "análises"} realizadas
            </p>
          </div>
          <Button onClick={() => setLocation("/upload")} className="gap-2">
            <Upload className="h-4 w-4" />
            Nova Auditoria
          </Button>
        </div>

        {!analyses || analyses.length === 0 ? (
          <Card>
            <CardContent className="py-16 text-center">
              <HistoryIcon className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">Nenhuma análise ainda</h3>
              <p className="text-sm text-muted-foreground mb-6">
                Faça o upload do seu primeiro contrato para começar.
              </p>
              <Button onClick={() => setLocation("/upload")} className="gap-2">
                <Upload className="h-4 w-4" />
                Iniciar Auditoria
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {analyses.map((analysis) => {
              const risk = (analysis.riskScore as RiskLevel) || "BAIXO";
              const RiskIcon = riskIcons[risk] || CheckCircle;
              const riskColor = riskColors[risk] || "text-emerald-400";

              return (
                <Card
                  key={analysis.id}
                  className="hover:border-primary/20 transition-colors cursor-pointer group"
                  onClick={() => setLocation(`/dashboard/${analysis.id}`)}
                >
                  <CardContent className="py-4">
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center shrink-0">
                        <FileText className="h-5 w-5 text-muted-foreground" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium truncate">
                          {analysis.fileName}
                        </p>
                        {(analysis as any).tipoDocumento && (
                          <p className="text-xs text-primary/80 truncate">
                            {(analysis as any).tipoDocumento}
                          </p>
                        )}
                        <p className="text-xs text-muted-foreground">
                          {new Date(analysis.createdAt).toLocaleDateString(
                            "pt-BR",
                            {
                              day: "2-digit",
                              month: "long",
                              year: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            }
                          )}
                        </p>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span
                          className={`flex items-center gap-1.5 text-xs font-medium ${riskColor}`}
                        >
                          <RiskIcon className="h-4 w-4" />
                          {riskLabels[risk] || "Baixo Risco"}
                        </span>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-muted-foreground hover:text-destructive"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent onClick={(e) => e.stopPropagation()}>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Remover análise?</AlertDialogTitle>
                              <AlertDialogDescription>
                                Esta ação não pode ser desfeita. A análise será
                                permanentemente removida.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancelar</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={(e) => {
                                  e.stopPropagation();
                                  deleteMutation.mutate({ id: analysis.id });
                                }}
                                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                              >
                                Remover
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                        <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
