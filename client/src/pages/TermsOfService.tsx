import Navbar from "@/components/Navbar";
import { Shield } from "lucide-react";
import { Link } from "wouter";

export default function TermsOfService() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <main className="container max-w-3xl py-16 px-4">
        <div className="mb-10">
          <div className="flex items-center gap-2 mb-4">
            <Shield className="h-6 w-6 text-primary" aria-hidden="true" />
            <h1 className="text-3xl font-bold tracking-tight">Termos de Serviço</h1>
          </div>
          <p className="text-sm text-muted-foreground">Última atualização: outubro de 2026</p>
        </div>

        <div className="prose prose-invert prose-sm max-w-none space-y-8 text-muted-foreground leading-relaxed">

          <section aria-labelledby="service-heading">
            <h2 id="service-heading" className="text-lg font-semibold text-foreground mb-3">1. O serviço</h2>
            <p>
              O <strong className="text-foreground">LexRay</strong> é uma ferramenta de apoio à análise contratual que
              utiliza inteligência artificial para identificar potenciais pontos de atenção em contratos.
            </p>
            <div className="mt-3 rounded-lg border border-amber-500/30 bg-amber-500/5 p-4">
              <p className="font-semibold text-amber-400 mb-2">Aviso Legal Importante</p>
              <p>
                O LexRay <strong className="text-foreground">NÃO substitui a consulta a um advogado</strong>.
                Em conformidade com o Estatuto da Advocacia (Lei 8.906/94) e as diretrizes da OAB, o LexRay não
                presta consultoria jurídica, não emite pareceres legais e não substitui profissionais habilitados.
                As análises geradas são de caráter informativo e educacional.
              </p>
            </div>
          </section>

          <section aria-labelledby="eligibility-heading">
            <h2 id="eligibility-heading" className="text-lg font-semibold text-foreground mb-3">2. Elegibilidade</h2>
            <p>
              Para usar o LexRay você deve ter pelo menos <strong className="text-foreground">18 anos de idade</strong>.
              Ao usar o serviço, você declara ter atingido essa idade. Caso contrário, não utilize a plataforma.
            </p>
          </section>

          <section aria-labelledby="use-heading">
            <h2 id="use-heading" className="text-lg font-semibold text-foreground mb-3">3. Uso aceitável</h2>
            <p>Você concorda em não usar o LexRay para:</p>
            <ul className="list-disc list-inside space-y-1 mt-2">
              <li>Analisar documentos que você não tem autorização para acessar</li>
              <li>Atividades ilegais ou fraudulentas</li>
              <li>Tentar comprometer a segurança ou disponibilidade da plataforma</li>
              <li>Fazer engenharia reversa do sistema</li>
              <li>Criar contas falsas ou compartilhar credenciais</li>
            </ul>
          </section>

          <section aria-labelledby="dark-patterns-heading">
            <h2 id="dark-patterns-heading" className="text-lg font-semibold text-foreground mb-3">4. Transparência e práticas proibidas</h2>
            <p>
              O LexRay se compromete a não utilizar padrões obscuros (<em>dark patterns</em>):
            </p>
            <ul className="list-disc list-inside space-y-1 mt-2">
              <li>Não há taxas ocultas ou cobranças surpresa</li>
              <li>Não utilizamos técnicas de urgência artificial para forçar decisões</li>
              <li>Não vendemos ou compartilhamos dados de usuários com anunciantes</li>
              <li>Cancelamento de conta é simples e imediato</li>
            </ul>
          </section>

          <section aria-labelledby="accuracy-heading">
            <h2 id="accuracy-heading" className="text-lg font-semibold text-foreground mb-3">5. Precisão das análises</h2>
            <p>
              As análises geradas pela IA são baseadas em padrões de linguagem e não constituem
              certeza jurídica. O LexRay não garante que todas as cláusulas problemáticas serão
              identificadas. Sempre consulte um advogado antes de tomar decisões baseadas nas
              análises desta ferramenta.
            </p>
            <p className="mt-2">
              Não fazemos afirmações não comprovadas sobre a precisão do sistema. A ferramenta é
              uma assistência, não um substituto.
            </p>
          </section>

          <section aria-labelledby="ip-heading">
            <h2 id="ip-heading" className="text-lg font-semibold text-foreground mb-3">6. Propriedade intelectual</h2>
            <p>
              O código, design e marca LexRay são de propriedade do desenvolvedor.
              Os resultados das análises dos seus contratos pertencem a você.
              Os ícones são da biblioteca Lucide React (licença ISC).
              As fontes utilizadas são fontes de sistema padrão, sem necessidade de licenciamento adicional.
            </p>
          </section>

          <section aria-labelledby="refund-heading">
            <h2 id="refund-heading" className="text-lg font-semibold text-foreground mb-3">7. Política de Reembolso</h2>
            <p>
              O LexRay atualmente opera em modo de acesso gratuito / beta. Não há cobranças ativas.
              Quando planos pagos forem lançados, a política de reembolso será detalhada antes de qualquer
              cobrança e você terá no mínimo 7 dias corridos para solicitar reembolso integral após
              qualquer nova assinatura, em conformidade com o Código de Defesa do Consumidor (Art. 49, CDC).
            </p>
          </section>

          <section aria-labelledby="termination-heading">
            <h2 id="termination-heading" className="text-lg font-semibold text-foreground mb-3">8. Encerramento de conta</h2>
            <p>
              Você pode solicitar a exclusão da sua conta e de todos os seus dados a qualquer momento
              através da nossa <Link href="/delete-account" className="text-primary underline">página de exclusão de conta</Link> ou
              por e-mail em <a href="mailto:privacidade@lexray.com.br" className="text-primary underline">privacidade@lexray.com.br</a>.
            </p>
            <p className="mt-2">
              Reservamo-nos o direito de suspender contas que violem estes Termos, com aviso prévio
              exceto em casos de uso malicioso ou ilegal.
            </p>
          </section>

          <section aria-labelledby="liability-heading">
            <h2 id="liability-heading" className="text-lg font-semibold text-foreground mb-3">9. Limitação de responsabilidade</h2>
            <p>
              O LexRay é fornecido "no estado em que se encontra". Não nos responsabilizamos por
              decisões tomadas com base nas análises geradas. A responsabilidade total do LexRay,
              em qualquer hipótese, é limitada ao valor pago pelo usuário nos últimos 12 meses.
            </p>
          </section>

          <section aria-labelledby="jurisdiction-heading">
            <h2 id="jurisdiction-heading" className="text-lg font-semibold text-foreground mb-3">10. Foro e legislação</h2>
            <p>
              Estes Termos são regidos pela legislação brasileira. Fica eleito o foro da Comarca de
              Sorocaba/SP para resolução de disputas, salvo quando a lei determine o foro do consumidor.
            </p>
          </section>

          <section aria-labelledby="contact-heading">
            <h2 id="contact-heading" className="text-lg font-semibold text-foreground mb-3">11. Contato</h2>
            <p>Para dúvidas sobre estes Termos:</p>
            <ul className="list-disc list-inside space-y-1 mt-2">
              <li>E-mail: <a href="mailto:contato@lexray.com.br" className="text-primary underline">contato@lexray.com.br</a></li>
              <li>Privacidade / LGPD: <a href="mailto:privacidade@lexray.com.br" className="text-primary underline">privacidade@lexray.com.br</a></li>
            </ul>
          </section>

        </div>
      </main>

      <footer className="border-t border-border/50 bg-background mt-16">
        <div className="container py-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" aria-hidden="true" />
            <span className="font-semibold">LexRay</span>
          </div>
          <div className="flex gap-4 text-sm text-muted-foreground">
            <Link href="/privacy" className="hover:text-foreground transition-colors">Privacidade</Link>
            <Link href="/terms" className="hover:text-foreground transition-colors">Termos</Link>
            <Link href="/" className="hover:text-foreground transition-colors">Início</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
