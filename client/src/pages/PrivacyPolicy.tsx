import Navbar from "@/components/Navbar";
import { Shield } from "lucide-react";
import { Link } from "wouter";

export default function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <main className="container max-w-3xl py-16 px-4">
        <div className="mb-10">
          <div className="flex items-center gap-2 mb-4">
            <Shield className="h-6 w-6 text-primary" aria-hidden="true" />
            <h1 className="text-3xl font-bold tracking-tight">Política de Privacidade</h1>
          </div>
          <p className="text-sm text-muted-foreground">Última atualização: outubro de 2026</p>
        </div>

        <div className="prose prose-invert prose-sm max-w-none space-y-8 text-muted-foreground leading-relaxed">

          <section aria-labelledby="intro-heading">
            <h2 id="intro-heading" className="text-lg font-semibold text-foreground mb-3">1. Quem somos</h2>
            <p>
              O <strong className="text-foreground">LexRay</strong> é uma ferramenta de auditoria inteligente de contratos
              jurídicos desenvolvida por Filipe Pimenta de Souza, com sede em Sorocaba, SP, Brasil.
              Contato: <a href="mailto:contato@lexray.com.br" className="text-primary underline">contato@lexray.com.br</a>.
            </p>
          </section>

          <section aria-labelledby="data-heading">
            <h2 id="data-heading" className="text-lg font-semibold text-foreground mb-3">2. Dados que coletamos</h2>
            <p>Coletamos apenas o mínimo necessário para prestar o serviço:</p>
            <ul className="list-disc list-inside space-y-1 mt-2">
              <li><strong className="text-foreground">Dados de conta:</strong> nome e e-mail obtidos do provedor OAuth no momento do login.</li>
              <li><strong className="text-foreground">Histórico de análises:</strong> nome do arquivo enviado, tipo de documento detectado, pontuação de risco e pontos de atenção gerados pela IA.</li>
              <li><strong className="text-foreground">Dados técnicos:</strong> logs de acesso padrão (IP, timestamp, user-agent) retidos por até 30 dias para segurança.</li>
            </ul>
            <p className="mt-3">
              <strong className="text-foreground">O conteúdo do PDF enviado não é armazenado.</strong> O texto extraído é
              processado na memória e descartado imediatamente após a análise, em conformidade com a LGPD (Lei 13.709/2018).
            </p>
          </section>

          <section aria-labelledby="nodata-heading">
            <h2 id="nodata-heading" className="text-lg font-semibold text-foreground mb-3">3. O que não coletamos</h2>
            <ul className="list-disc list-inside space-y-1">
              <li>Dados de menores de 18 anos (veja seção 9)</li>
              <li>Informações financeiras ou de pagamento</li>
              <li>Geolocalização</li>
              <li>Dados desnecessários ao funcionamento do serviço</li>
            </ul>
          </section>

          <section aria-labelledby="use-heading">
            <h2 id="use-heading" className="text-lg font-semibold text-foreground mb-3">4. Como usamos seus dados</h2>
            <ul className="list-disc list-inside space-y-1">
              <li>Autenticar seu acesso à plataforma</li>
              <li>Armazenar o histórico de análises para consulta futura</li>
              <li>Melhorar o serviço (métricas agregadas e anônimas)</li>
              <li>Cumprir obrigações legais</li>
            </ul>
            <p className="mt-3">Não vendemos, alugamos nem compartilhamos seus dados com terceiros para fins de marketing.</p>
          </section>

          <section aria-labelledby="sdk-heading">
            <h2 id="sdk-heading" className="text-lg font-semibold text-foreground mb-3">5. Terceiros e SDKs</h2>
            <p>O LexRay utiliza os seguintes serviços de terceiros:</p>
            <ul className="list-disc list-inside space-y-1 mt-2">
              <li><strong className="text-foreground">Anthropic (Claude API):</strong> para processamento de linguagem natural. O texto do contrato é enviado à API da Anthropic conforme sua <a href="https://www.anthropic.com/privacy" className="text-primary underline" target="_blank" rel="noopener noreferrer">política de privacidade</a>.</li>
              <li><strong className="text-foreground">Provedor OAuth:</strong> para autenticação. Nenhuma senha é armazenada por nós.</li>
              <li><strong className="text-foreground">Banco de dados MySQL:</strong> hospedado em ambiente seguro com criptografia em repouso.</li>
            </ul>
          </section>

          <section aria-labelledby="cookies-heading">
            <h2 id="cookies-heading" className="text-lg font-semibold text-foreground mb-3">6. Política de Cookies</h2>
            <p>Usamos apenas cookies estritamente necessários:</p>
            <ul className="list-disc list-inside space-y-1 mt-2">
              <li><strong className="text-foreground">Cookie de sessão:</strong> identifica sua sessão autenticada. HttpOnly, Secure, SameSite. Expira ao fechar o navegador ou após logout.</li>
              <li><strong className="text-foreground">Cookie de consentimento:</strong> armazena sua resposta ao aviso de cookies. Dura 365 dias.</li>
            </ul>
            <p className="mt-3">Não usamos cookies de rastreamento, analytics de terceiros ou publicidade.</p>
          </section>

          <section aria-labelledby="rights-heading">
            <h2 id="rights-heading" className="text-lg font-semibold text-foreground mb-3">7. Seus direitos (LGPD / GDPR)</h2>
            <p>Você tem direito a:</p>
            <ul className="list-disc list-inside space-y-1 mt-2">
              <li>Acessar os dados que temos sobre você</li>
              <li>Corrigir dados incorretos</li>
              <li>Solicitar a exclusão de todos os seus dados (<Link href="/delete-account" className="text-primary underline">clique aqui</Link>)</li>
              <li>Portabilidade dos dados</li>
              <li>Revogar consentimento a qualquer momento</li>
            </ul>
            <p className="mt-3">Para exercer qualquer direito, envie e-mail para <a href="mailto:privacidade@lexray.com.br" className="text-primary underline">privacidade@lexray.com.br</a>. Respondemos em até 15 dias úteis.</p>
          </section>

          <section aria-labelledby="retention-heading">
            <h2 id="retention-heading" className="text-lg font-semibold text-foreground mb-3">8. Retenção de dados</h2>
            <p>
              Dados de conta e histórico de análises são retidos enquanto sua conta estiver ativa.
              Ao solicitar exclusão da conta, todos os seus dados são removidos permanentemente em até 5 dias úteis.
              Logs de segurança são retidos por 30 dias e então excluídos automaticamente.
            </p>
          </section>

          <section aria-labelledby="minors-heading">
            <h2 id="minors-heading" className="text-lg font-semibold text-foreground mb-3">9. Menores de idade</h2>
            <p>
              O LexRay é destinado exclusivamente a pessoas com 18 anos ou mais. Não coletamos
              intencionalmente dados de menores. Se você acredita que um menor forneceu dados ao LexRay,
              entre em contato em <a href="mailto:privacidade@lexray.com.br" className="text-primary underline">privacidade@lexray.com.br</a> para remoção imediata.
            </p>
          </section>

          <section aria-labelledby="security-heading">
            <h2 id="security-heading" className="text-lg font-semibold text-foreground mb-3">10. Segurança</h2>
            <p>
              Adotamos medidas técnicas e organizacionais para proteger seus dados, incluindo:
              HTTPS obrigatório, cookies httpOnly e Secure, headers de segurança (CSP, HSTS, X-Frame-Options),
              rate limiting, validação de entradas e controles de acesso por usuário.
            </p>
          </section>

          <section aria-labelledby="changes-heading">
            <h2 id="changes-heading" className="text-lg font-semibold text-foreground mb-3">11. Alterações nesta política</h2>
            <p>
              Notificaremos mudanças significativas por e-mail ou aviso na plataforma. O uso continuado
              após a vigência de nova versão implica aceitação.
            </p>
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
