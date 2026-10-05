import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import Navbar from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import {
  Shield,
  FileSearch,
  AlertTriangle,
  Scale,
  ArrowRight,
  CheckCircle,
  Lock,
  Zap,
} from "lucide-react";
import { Link, useLocation } from "wouter";

export default function Home() {
  const { isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();

  const handleStart = () => {
    if (isAuthenticated) {
      setLocation("/upload");
    } else {
      window.location.href = getLoginUrl();
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />

      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primary/3" />
        <div className="absolute top-20 left-10 w-72 h-72 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-10 right-10 w-96 h-96 bg-primary/3 rounded-full blur-3xl" />

        <div className="container relative py-24 md:py-32 lg:py-40">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-sm text-primary mb-8">
              <Shield className="h-4 w-4" />
              Auditoria Jurídica com Inteligência Artificial
            </div>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight mb-6">
              Identifique riscos em
              <span className="text-primary"> contratos</span> antes que
              se tornem problemas
            </h1>

            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
              O LexRay analisa seus contratos de prestação de serviços em
              segundos, identificando cláusulas de risco e sugerindo melhorias
              com base no Direito Brasileiro.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" className="gap-2 text-base h-12 px-8" onClick={handleStart}>
                Iniciar Auditoria
                <ArrowRight className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-border/50 bg-card/50">
        <div className="container py-20">
          <div className="text-center mb-14">
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight mb-4">
              Como funciona
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Três passos simples para uma análise completa do seu contrato.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {[
              {
                icon: FileSearch,
                step: "01",
                title: "Envie o contrato",
                desc: "Faça upload do PDF do seu contrato. O arquivo é processado e descartado imediatamente (LGPD).",
              },
              {
                icon: Zap,
                step: "02",
                title: "IA analisa",
                desc: "Nossa IA audita 4 pilares: Rescisão, Propriedade Intelectual, Responsabilidade Civil e Foro.",
              },
              {
                icon: AlertTriangle,
                step: "03",
                title: "Veja os riscos",
                desc: "Receba um dashboard visual com semáforo de risco e sugestões de melhoria para cada cláusula.",
              },
            ].map((item) => (
              <div
                key={item.step}
                className="relative rounded-xl border border-border/50 bg-card p-6 text-card-foreground"
              >
                <span className="text-5xl font-extrabold text-primary/10 absolute top-4 right-4">
                  {item.step}
                </span>
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <item.icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-lg font-semibold mb-2">{item.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-border/50">
        <div className="container py-20">
          <div className="text-center mb-14">
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight mb-4">
              4 Pilares de Análise
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Cada contrato é auditado sob os aspectos mais críticos do Direito
              Contratual Brasileiro.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto">
            {[
              {
                icon: Scale,
                title: "Rescisão",
                desc: "Cláusulas de término, multas e condições de saída do contrato.",
                color: "text-red-400",
              },
              {
                icon: Lock,
                title: "Propriedade Intelectual",
                desc: "Titularidade de criações, licenças e cessão de direitos.",
                color: "text-amber-400",
              },
              {
                icon: Shield,
                title: "Responsabilidade Civil",
                desc: "Limitações de responsabilidade, indenizações e garantias.",
                color: "text-blue-400",
              },
              {
                icon: CheckCircle,
                title: "Foro",
                desc: "Jurisdição competente, arbitragem e resolução de conflitos.",
                color: "text-emerald-400",
              },
            ].map((pillar) => (
              <div
                key={pillar.title}
                className="rounded-xl border border-border/50 bg-card p-5 text-card-foreground hover:border-primary/30 transition-colors"
              >
                <pillar.icon className={`h-8 w-8 ${pillar.color} mb-4`} />
                <h3 className="font-semibold mb-2">{pillar.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {pillar.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-border/50 bg-card/50">
        <div className="container py-16">
          <div className="max-w-3xl mx-auto rounded-xl border border-amber-500/30 bg-amber-500/5 p-6 md:p-8">
            <div className="flex gap-4">
              <div className="shrink-0">
                <div className="h-10 w-10 rounded-full bg-amber-500/10 flex items-center justify-center">
                  <Scale className="h-5 w-5 text-amber-500" />
                </div>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-amber-400 mb-3">
                  Aviso Legal — Compliance OAB
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed mb-3">
                  O LexRay é uma ferramenta de apoio à análise contratual que
                  utiliza inteligência artificial para identificar potenciais
                  pontos de atenção em contratos. Esta ferramenta{" "}
                  <strong className="text-foreground">
                    NÃO substitui a consulta a um advogado
                  </strong>
                  .
                </p>
                <p className="text-sm text-muted-foreground leading-relaxed mb-3">
                  Em conformidade com o Estatuto da Advocacia (Lei 8.906/94) e
                  as diretrizes da Ordem dos Advogados do Brasil (OAB), o LexRay
                  não presta consultoria jurídica, não emite pareceres legais e
                  não substitui o trabalho de profissionais habilitados pela OAB.
                </p>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  As análises geradas são de caráter informativo e educacional.
                  Para decisões jurídicas, consulte sempre um advogado
                  devidamente inscrito na OAB. Em conformidade com a LGPD (Lei
                  13.709/2018), nenhum documento enviado é armazenado após o
                  processamento.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-border/50 bg-background">
        <div className="container py-10 flex flex-col gap-6">
          <div className="flex flex-col md:flex-row items-start justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Shield className="h-5 w-5 text-primary" aria-hidden="true" />
                <span className="font-semibold">LexRay</span>
              </div>
              <p className="text-sm text-muted-foreground max-w-xs">
                Auditoria inteligente de contratos jurídicos.<br />
                Ferramenta de apoio — não substitui consultoria jurídica.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-8">
              <div>
                <p className="text-sm font-semibold text-foreground mb-2">Legal</p>
                <ul className="space-y-1">
                  <li><Link href="/privacy" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Política de Privacidade</Link></li>
                  <li><Link href="/terms" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Termos de Serviço</Link></li>
                  <li><Link href="/delete-account" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Excluir minha conta</Link></li>
                </ul>
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground mb-2">Contato</p>
                <ul className="space-y-1">
                  <li>
                    <a href="mailto:contato@lexray.com.br" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                      contato@lexray.com.br
                    </a>
                  </li>
                  <li>
                    <a href="mailto:privacidade@lexray.com.br" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                      privacidade@lexray.com.br
                    </a>
                  </li>
                  <li className="text-sm text-muted-foreground">Sorocaba, SP, Brasil</li>
                </ul>
              </div>
            </div>
          </div>
          <div className="border-t border-border/50 pt-4 flex flex-col sm:flex-row items-center justify-between gap-2">
            <p className="text-xs text-muted-foreground">
              &copy; {new Date().getFullYear()} LexRay. Todos os direitos reservados.
            </p>
            <p className="text-xs text-muted-foreground">
              Em conformidade com LGPD (Lei 13.709/2018) e Estatuto da OAB (Lei 8.906/94).
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
