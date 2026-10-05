import { useAuth } from "@/_core/hooks/useAuth";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { Shield, Trash2, AlertTriangle, CheckCircle, Loader2 } from "lucide-react";
import { useState } from "react";
import { Link } from "wouter";
import { toast } from "sonner";

export default function DeleteAccount() {
  const { isAuthenticated, logout } = useAuth();
  const [confirmed, setConfirmed] = useState(false);
  const [deleted, setDeleted] = useState(false);

  const deleteMutation = trpc.auth.deleteAccount.useMutation({
    onSuccess: () => {
      setDeleted(true);
      toast.success("Conta e dados excluídos com sucesso.");
      setTimeout(() => logout(), 2000);
    },
    onError: (err) => {
      toast.error(err.message || "Erro ao excluir conta.");
    },
  });

  if (deleted) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <Navbar />
        <div className="container max-w-lg py-24 text-center">
          <CheckCircle className="h-16 w-16 text-emerald-500 mx-auto mb-6" aria-hidden="true" />
          <h1 className="text-2xl font-bold mb-3">Conta excluída</h1>
          <p className="text-muted-foreground">Todos os seus dados foram removidos. Você será desconectado em instantes.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <main className="container max-w-lg py-16 px-4">
        <div className="flex items-center gap-2 mb-8">
          <Shield className="h-6 w-6 text-primary" aria-hidden="true" />
          <h1 className="text-2xl font-bold tracking-tight">Exclusão de Conta</h1>
        </div>

        {!isAuthenticated ? (
          <Card>
            <CardContent className="py-10 text-center">
              <p className="text-muted-foreground mb-4">
                Você precisa estar autenticado para solicitar a exclusão da conta.
              </p>
              <Button asChild>
                <Link href="/">Voltar ao início</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <>
            <Card className="border-destructive/30 bg-destructive/5 mb-6">
              <CardContent className="py-6">
                <div className="flex gap-3">
                  <AlertTriangle className="h-5 w-5 text-destructive shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-destructive mb-2">Ação irreversível</p>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      Ao confirmar, os seguintes dados serão <strong className="text-foreground">permanentemente excluídos</strong>:
                    </p>
                    <ul className="text-sm text-muted-foreground list-disc list-inside mt-2 space-y-1">
                      <li>Seus dados de conta (nome, e-mail)</li>
                      <li>Todo o histórico de análises de contratos</li>
                      <li>Preferências e configurações</li>
                    </ul>
                    <p className="text-sm text-muted-foreground mt-3">
                      Esta ação não pode ser desfeita. Em conformidade com o Art. 18 da LGPD.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="rounded-lg border border-border p-4 mb-6">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={confirmed}
                  onChange={(e) => setConfirmed(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-border accent-primary"
                  id="confirm-delete"
                  aria-required="true"
                />
                <span className="text-sm text-muted-foreground">
                  Entendo que todos os meus dados serão excluídos permanentemente e não há como
                  desfazer esta ação.
                </span>
              </label>
            </div>

            <div className="flex gap-3">
              <Button variant="outline" asChild className="flex-1">
                <Link href="/">Cancelar</Link>
              </Button>
              <Button
                variant="destructive"
                className="flex-1 gap-2"
                disabled={!confirmed || deleteMutation.isPending}
                onClick={() => deleteMutation.mutate()}
              >
                {deleteMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                )}
                Excluir minha conta
              </Button>
            </div>

            <p className="text-xs text-muted-foreground mt-6 text-center">
              Prefere fazer por e-mail?{" "}
              <a href="mailto:privacidade@lexray.com.br" className="text-primary underline">
                privacidade@lexray.com.br
              </a>
            </p>
          </>
        )}
      </main>
    </div>
  );
}
