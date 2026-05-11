import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { trpc } from "@/lib/trpc";
import {
  Upload as UploadIcon,
  FileText,
  X,
  Shield,
  Loader2,
  AlertTriangle,
  Scale,
} from "lucide-react";
import { useCallback, useState, useRef, useEffect } from "react";
import { useLocation } from "wouter";
import { toast } from "sonner";

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ACCEPTED_TYPE = "application/pdf";

export default function Upload() {
  const { user, loading: authLoading, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const [file, setFile] = useState<File | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [progress, setProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const progressInterval = useRef<ReturnType<typeof setInterval> | null>(null);

  const analyzeMutation = trpc.analysis.analyze.useMutation({
    onSuccess: (data) => {
      if (progressInterval.current) clearInterval(progressInterval.current);
      setProgress(100);
      toast.success("Análise concluída!");
      setTimeout(() => setLocation(`/dashboard/${data.id}`), 500);
    },
    onError: (error) => {
      if (progressInterval.current) clearInterval(progressInterval.current);
      setProgress(0);
      toast.error(error.message || "Erro ao analisar o contrato.");
    },
  });

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      window.location.href = getLoginUrl();
    }
  }, [authLoading, isAuthenticated]);

  const validateFile = useCallback((f: File): string | null => {
    if (f.type !== ACCEPTED_TYPE) {
      return "Apenas arquivos PDF são aceitos.";
    }
    if (f.size > MAX_FILE_SIZE) {
      return "O arquivo excede o tamanho máximo de 10MB.";
    }
    return null;
  }, []);

  const handleFileSelect = useCallback(
    (f: File) => {
      const error = validateFile(f);
      if (error) {
        toast.error(error);
        return;
      }
      setFile(f);
    },
    [validateFile]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      const dropped = e.dataTransfer.files[0];
      if (dropped) handleFileSelect(dropped);
    },
    [handleFileSelect]
  );

  const handleSubmit = async () => {
    if (!file || !termsAccepted) return;

    setProgress(5);
    progressInterval.current = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 90) return prev;
        return prev + Math.random() * 8;
      });
    }, 800);

    const reader = new FileReader();
    reader.onload = () => {
      const base64 = (reader.result as string).split(",")[1];
      analyzeMutation.mutate({
        fileBase64: base64,
        fileName: file.name,
      });
    };
    reader.readAsDataURL(file);
  };

  if (authLoading) {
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

      <div className="container py-12 max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold tracking-tight mb-2">
            Nova Auditoria
          </h1>
          <p className="text-muted-foreground">
            Envie um contrato em PDF para análise de riscos.
          </p>
        </div>

        {analyzeMutation.isPending ? (
          <Card className="border-primary/20">
            <CardContent className="py-12">
              <div className="flex flex-col items-center gap-6">
                <div className="relative">
                  <div className="h-20 w-20 rounded-full border-4 border-primary/20 flex items-center justify-center">
                    <Loader2 className="h-10 w-10 animate-spin text-primary" />
                  </div>
                </div>
                <div className="text-center">
                  <h3 className="text-lg font-semibold mb-1">
                    Analisando contrato...
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    A IA está auditando as cláusulas do seu contrato. Isso pode
                    levar alguns segundos.
                  </p>
                </div>
                <div className="w-full max-w-sm">
                  <Progress value={progress} className="h-2" />
                  <p className="text-xs text-muted-foreground text-center mt-2">
                    {Math.round(progress)}% concluído
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        ) : (
          <>
            <Card
              className={`border-2 border-dashed transition-colors ${
                dragOver
                  ? "border-primary bg-primary/5"
                  : file
                  ? "border-primary/40 bg-primary/5"
                  : "border-border hover:border-primary/30"
              }`}
            >
              <CardContent
                className="py-12"
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOver(true);
                }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
              >
                {file ? (
                  <div className="flex flex-col items-center gap-4">
                    <div className="h-16 w-16 rounded-xl bg-primary/10 flex items-center justify-center">
                      <FileText className="h-8 w-8 text-primary" />
                    </div>
                    <div className="text-center">
                      <p className="font-medium">{file.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {(file.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setFile(null)}
                      className="text-muted-foreground"
                    >
                      <X className="h-4 w-4 mr-1" />
                      Remover
                    </Button>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-4">
                    <div className="h-16 w-16 rounded-xl bg-muted flex items-center justify-center">
                      <UploadIcon className="h-8 w-8 text-muted-foreground" />
                    </div>
                    <div className="text-center">
                      <p className="font-medium mb-1">
                        Arraste o PDF aqui ou clique para selecionar
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Apenas PDF, máximo 10MB
                      </p>
                    </div>
                    <Button
                      variant="outline"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      Selecionar arquivo
                    </Button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".pdf"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleFileSelect(f);
                      }}
                    />
                  </div>
                )}
              </CardContent>
            </Card>

            <div className="mt-6 rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
              <div className="flex gap-3">
                <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
                <div className="text-sm text-muted-foreground">
                  <p className="font-medium text-amber-400 mb-1">
                    Termo de Uso Obrigatório
                  </p>
                  <p className="leading-relaxed mb-3">
                    O LexRay é uma ferramenta de apoio e{" "}
                    <strong className="text-foreground">
                      não substitui a consulta a um advogado
                    </strong>
                    . Em conformidade com o Estatuto da OAB (Lei 8.906/94), esta
                    ferramenta não presta consultoria jurídica. Nenhum documento
                    é armazenado após o processamento (LGPD).
                  </p>
                  <label className="flex items-start gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={termsAccepted}
                      onChange={(e) => setTermsAccepted(e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded border-border accent-primary"
                    />
                    <span>
                      Li e aceito os termos acima. Entendo que esta análise é
                      informativa e não constitui parecer jurídico.
                    </span>
                  </label>
                </div>
              </div>
            </div>

            <Button
              size="lg"
              className="w-full mt-6 h-12 text-base gap-2"
              disabled={!file || !termsAccepted}
              onClick={handleSubmit}
            >
              <Shield className="h-5 w-5" />
              Analisar Contrato
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
