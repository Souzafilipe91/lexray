# LexRay v1.2 — Documentação de Arquitetura e Deploy

> **LexRay** é uma plataforma SaaS de auditoria inteligente de contratos jurídicos, focada em pequenas empresas brasileiras. O sistema utiliza IA para analisar qualquer tipo de contrato (Prestação de Serviços, Acordos Judiciais, NDAs, Contratos de Locação, etc.), identificando automaticamente o tipo de documento e definindo as categorias de risco mais relevantes para cada caso.

---

## Visão Geral da Arquitetura

O LexRay é um **monolito full-stack** construído sobre o runtime Node.js. Frontend e backend são servidos pelo mesmo processo Express, eliminando a necessidade de configurar CORS ou gerenciar múltiplos serviços. Essa decisão arquitetural simplifica o deploy, reduz latência entre cliente e servidor, e mantém o projeto dentro de um único repositório.

A comunicação entre frontend e backend acontece via **tRPC**, um framework de chamadas de procedimento remoto com tipagem end-to-end. Isso significa que qualquer alteração na assinatura de uma procedure no servidor é automaticamente refletida no cliente em tempo de compilação, eliminando contratos de API manuais e reduzindo bugs de integração.

| Camada | Tecnologia | Responsabilidade |
|--------|-----------|-----------------|
| **Frontend** | React 19 + Tailwind CSS 4 | Interface de upload, Dashboard de Risco, Histórico |
| **Backend** | Express 4 + tRPC 11 | Rotas API, autenticação, processamento de contratos |
| **Banco de Dados** | TiDB (MySQL-compatível) via Drizzle ORM | Persistência de usuários e análises |
| **Autenticação** | Manus OAuth (session cookies + JWT) | Login, sessões, controle de acesso |
| **IA / LLM** | Manus Forge API (invokeLLM) | Análise jurídica dos contratos |
| **Geração de PDF** | Puppeteer (headless Chrome) | Exportação de relatórios em PDF dark mode |
| **Contraproposta** | Manus Forge API (invokeLLM) | Geração de e-mail de negociação |
| **Extração de Texto** | pdf-parse v2 | Extração de texto de arquivos PDF |

---

## Estrutura de Diretórios

```
lexray/
├── client/                    # Frontend React
│   ├── src/
│   │   ├── pages/             # Páginas da aplicação
│   │   │   ├── Home.tsx       # Landing page com disclaimer OAB
│   │   │   ├── Upload.tsx     # Upload de PDF com drag-and-drop
│   │   │   ├── Dashboard.tsx  # Dashboard de Risco (semáforo)
│   │   │   └── History.tsx    # Histórico de análises
│   │   ├── components/        # Componentes reutilizáveis (Navbar, UI)
│   │   ├── contexts/          # ThemeContext (dark mode)
│   │   ├── lib/trpc.ts        # Cliente tRPC tipado
│   │   └── index.css          # Tema escuro corporativo (CSS variables)
│   └── index.html             # Entry point com Google Fonts (Inter)
├── server/                    # Backend Express + tRPC
│   ├── _core/                 # Infraestrutura (OAuth, LLM, context, env)
│   │   ├── index.ts           # Entry point do servidor
│   │   ├── llm.ts             # Helper invokeLLM (Manus Forge API)
│   │   ├── env.ts             # Mapeamento de variáveis de ambiente
│   │   ├── oauth.ts           # Callback OAuth (/api/oauth/callback)
│   │   └── context.ts         # Contexto tRPC (autenticação por request)
│   ├── routers.ts             # Procedures tRPC (analyze, list, exportPdf, generateEmail)
│   ├── db.ts                  # Query helpers (Drizzle ORM)
│   ├── llm-analysis.ts        # System Prompt + chamada LLM estruturada
│   ├── pdf-extract.ts         # Extração de texto de PDF
│   └── pdf-report.ts          # Template HTML dark mode + geração PDF
├── drizzle/                   # Schema do banco e migrações
│   └── schema.ts              # Tabelas: users, analyses
├── shared/                    # Tipos compartilhados (frontend + backend)
│   ├── analysis.ts            # PontoAtencao, AnalysisResult, RiskLevel
│   └── const.ts               # Constantes (cookie name, timeouts)
├── DEPLOY.md                  # Este arquivo
└── todo.md                    # Tracking de features e bugs
```

---

## Fluxo Principal da Aplicação

O fluxo de auditoria de um contrato segue estas etapas, da perspectiva do usuário até o processamento interno:

**1. Acesso e Autenticação.** O usuário acessa a landing page, lê o aviso legal da OAB (que informa que a ferramenta não substitui um advogado) e faz login via Manus OAuth. O callback em `/api/oauth/callback` troca o código por um token, busca os dados do usuário, faz upsert no banco e define um cookie de sessão JWT assinado com `JWT_SECRET`.

**2. Upload do Contrato.** Na página `/upload`, o usuário faz drag-and-drop de um PDF (máximo 10MB). O frontend valida tipo e tamanho, converte o arquivo para Base64 e envia via `trpc.analysis.analyze.useMutation()`. O checkbox de aceite dos termos de uso é obrigatório antes do envio.

**3. Extração de Texto (LGPD).** O backend recebe o Base64, reconstrói o Buffer e usa `pdf-parse` v2 para extrair o texto. O buffer é descartado imediatamente após a extração — nenhum arquivo PDF é persistido em disco ou banco de dados, em conformidade com a LGPD.

**4. Análise por IA.** O texto extraído é enviado para a Manus Forge API via `invokeLLM()` com um System Prompt de auditor jurídico sênior. A resposta é forçada a seguir um JSON Schema estrito (`response_format: json_schema`), garantindo que o LLM retorne exatamente a estrutura esperada com `resumo_geral`, `pontos_atencao` e `clausulas_faltantes`.

**5. Persistência.** O resultado da análise é salvo na tabela `analyses` vinculado ao `userId` do usuário autenticado. Cada registro contém o resumo, os pontos de atenção (JSON), as cláusulas faltantes (JSON) e o score de risco geral calculado.

**6. Dashboard de Risco.** O frontend renderiza o resultado com codificação de cores tipo semáforo: vermelho para ALTO risco, amarelo para MEDIO, verde para BAIXO. O tipo de documento identificado pela IA é exibido como subtítulo. Os cards são agrupados dinamicamente pelas categorias que a IA definiu para aquele tipo de contrato (ex: "Reajuste de Aluguel" e "Multa Rescisória" para contratos de locação), com seções expansíveis mostrando a cláusula original e a sugestão de mercado.

**7. Exportação PDF.** O botão "Exportar PDF" no Dashboard aciona `trpc.analysis.exportPdf`, que renderiza um template HTML dark mode com os dados da análise e converte para PDF via Puppeteer (headless Chrome). O PDF é retornado como Base64 e baixado automaticamente pelo navegador.

**8. Gerador de Contraproposta.** O botão "Gerar E-mail de Negociação" no Dashboard aciona `trpc.analysis.generateEmail`, que faz uma segunda chamada ao LLM com um prompt de advogado corporativo sênior. O LLM recebe os riscos identificados e as cláusulas faltantes, e redige um e-mail formal e educado solicitando a alteração das cláusulas problemáticas. O texto é exibido em um modal com botão "Copiar para Área de Transferência".

**9. UX de Carregamento.** Durante a análise, a interface exibe mensagens dinâmicas que rotacionam a cada 4 segundos ("Extraindo texto...", "Identificando tipo de contrato...", "Avaliando riscos contratuais...", etc.), acompanhadas de uma barra de progresso e indicadores visuais de etapa.

---

## Modelo de Dados

O banco de dados utiliza TiDB (compatível com MySQL) acessado via Drizzle ORM. As tabelas são definidas em `drizzle/schema.ts` e as migrações são geradas com `pnpm drizzle-kit generate`.

### Tabela `users`

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| `id` | INT (PK, auto-increment) | Identificador interno |
| `openId` | VARCHAR(64), UNIQUE | ID do Manus OAuth |
| `name` | TEXT | Nome do usuário |
| `email` | VARCHAR(320) | Email do usuário |
| `loginMethod` | VARCHAR(64) | Método de login (google, github, etc.) |
| `role` | ENUM('user', 'admin') | Papel do usuário |
| `createdAt` | TIMESTAMP | Data de criação |
| `updatedAt` | TIMESTAMP | Última atualização |
| `lastSignedIn` | TIMESTAMP | Último login |

### Tabela `analyses`

| Coluna | Tipo | Descrição |
|--------|------|-----------|
| `id` | INT (PK, auto-increment) | Identificador da análise |
| `userId` | INT (FK → users.id) | Proprietário da análise (isolamento multi-tenant) |
| `fileName` | VARCHAR(512) | Nome do arquivo PDF original |
| `tipoDocumento` | VARCHAR(256) | Tipo de documento identificado pela IA |
| `resumoGeral` | TEXT | Resumo geral da análise |
| `pontosAtencao` | JSON | Array de pontos de atenção estruturados |
| `clausulasFaltantes` | JSON | Array de cláusulas ausentes |
| `riskScore` | VARCHAR(16) | Score geral: ALTO, MEDIO ou BAIXO |
| `createdAt` | TIMESTAMP | Data da análise |

O campo `userId` garante o **isolamento multi-tenant**: cada query de leitura, atualização ou exclusão filtra obrigatoriamente por `userId`, impedindo que um usuário acesse dados de outro.

---

## Integração com IA (LLM)

A análise jurídica é feita pelo módulo `server/llm-analysis.ts`, que utiliza o helper `invokeLLM` da plataforma Manus. As credenciais são injetadas automaticamente via `BUILT_IN_FORGE_API_URL` e `BUILT_IN_FORGE_API_KEY` — não há necessidade de configurar chaves de API manualmente.

O System Prompt instrui o LLM a atuar como um "auditor jurídico sênior do Direito Brasileiro" seguindo um processo de 3 passos: (1) identificar o tipo de documento, (2) definir as 3-4 categorias de risco mais críticas para aquele tipo específico, e (3) analisar o documento focando nessas categorias dinâmicas. Isso permite que o sistema analise qualquer tipo de contrato sem ficar restrito a categorias fixas.

A resposta é forçada via `response_format: { type: "json_schema" }` com um schema que inclui `tipo_documento`, `categoria_dinamica` em cada ponto de atenção, e os enums `"ALTO" | "MEDIO" | "BAIXO"` para `nivel_risco`. Isso elimina a possibilidade de respostas mal formatadas.

---

## Variáveis de Ambiente

Todas as variáveis são gerenciadas automaticamente pela plataforma Manus. Nenhuma chave está hardcoded no código.

| Variável | Escopo | Descrição |
|----------|--------|-----------|
| `DATABASE_URL` | Server | Connection string do TiDB |
| `JWT_SECRET` | Server | Chave para assinar cookies de sessão |
| `VITE_APP_ID` | Client + Server | ID da aplicação Manus OAuth |
| `OAUTH_SERVER_URL` | Server | URL do servidor OAuth Manus |
| `VITE_OAUTH_PORTAL_URL` | Client | URL do portal de login |
| `OWNER_OPEN_ID` | Server | OpenID do proprietário (admin automático) |
| `OWNER_NAME` | Server | Nome do proprietário |
| `BUILT_IN_FORGE_API_URL` | Server | URL da API Forge (LLM, storage) |
| `BUILT_IN_FORGE_API_KEY` | Server | Bearer token para API Forge |
| `VITE_FRONTEND_FORGE_API_URL` | Client | URL Forge para acesso frontend |
| `VITE_FRONTEND_FORGE_API_KEY` | Client | Token Forge para frontend |
| `VITE_APP_TITLE` | Client | Título da aplicação |
| `VITE_APP_LOGO` | Client | URL do logo |

---

## Conformidade e Segurança

O LexRay foi projetado com as seguintes práticas de segurança e conformidade:

**LGPD.** Nenhum arquivo PDF é armazenado após a extração do texto. O buffer é processado em memória e descartado imediatamente. Apenas o resultado da análise (texto estruturado) é persistido no banco, vinculado ao usuário que solicitou.

**OAB.** A landing page exibe um aviso legal obrigatório informando que "esta ferramenta não substitui a consulta a um advogado devidamente registrado na OAB" e que os resultados são "para fins de suporte à decisão de negócios". O mesmo disclaimer aparece no rodapé do relatório PDF exportado.

**Isolamento de Dados.** Todas as queries de análise filtram por `userId`, garantindo que um usuário autenticado só acesse seus próprios dados. As procedures protegidas (`protectedProcedure`) rejeitam automaticamente requisições sem sessão válida.

**XSS Prevention.** O template de PDF utiliza escape de HTML em todos os campos de texto antes da renderização, prevenindo injeção de scripts maliciosos via conteúdo de contratos.

---

## Deploy na Plataforma Manus

O LexRay está configurado para deploy direto na plataforma Manus, que fornece hosting integrado com banco de dados, autenticação e domínio customizado.

### Passos para Publicar

1. Certifique-se de que existe um checkpoint salvo (o mais recente aparece na interface com o botão "Publish").
2. Clique no botão **Publish** no canto superior direito do painel de gerenciamento.
3. Aguarde o build e deploy automático (geralmente 1-3 minutos).

### Configurar Domínio Customizado

1. No painel de gerenciamento, acesse **Settings > Domains**.
2. Você pode: (a) modificar o prefixo do domínio gerado automaticamente (`xxx.manus.space`), (b) comprar um novo domínio diretamente dentro do Manus, ou (c) vincular um domínio próprio existente.
3. Para vincular um domínio existente, adicione o domínio no painel e configure os registros DNS (CNAME) conforme as instruções exibidas.
4. O certificado SSL é provisionado automaticamente após a verificação do DNS.

### Exportar para GitHub

1. No painel de gerenciamento, clique no menu **"..."** (três pontos) no canto superior direito.
2. Selecione a opção de exportar para GitHub.
3. Ou acesse **Settings > GitHub** para configurar a exportação para um repositório sob sua conta.

---

## Scripts Disponíveis

| Comando | Descrição |
|---------|-----------|
| `pnpm dev` | Inicia o servidor de desenvolvimento com hot-reload |
| `pnpm build` | Build de produção (Vite + esbuild) |
| `pnpm start` | Inicia o servidor de produção |
| `pnpm test` | Executa todos os testes (Vitest) |
| `pnpm check` | Verificação de tipos TypeScript |
| `pnpm db:push` | Gera e aplica migrações do banco |

---

## Testes

O projeto possui 31 testes automatizados cobrindo:

| Suite | Testes | Cobertura |
|-------|--------|-----------|
| `analysis.test.ts` | 8 | System Prompt, JSON Schema, computeOverallRisk |
| `routers.test.ts` | 15 | Todas as procedures tRPC (analyze, list, getById, delete, exportPdf, generateEmail) |
| `pdf-report.test.ts` | 7 | Template HTML, escape XSS, dark mode, disclaimer OAB |
| `auth.logout.test.ts` | 1 | Limpeza de cookie de sessão |

Para executar: `pnpm test`

---

## Roadmap (Próximas Versões)

Funcionalidades planejadas para evolução do produto:

1. **Comparativo entre contratos** — Upload de duas versões para diff visual de riscos.
2. **Planos e monetização** — Integração Stripe com plano gratuito (3 análises/mês) e premium.
3. ~~Suporte a mais tipos de contrato~~ — **Implementado na v1.1** com categorias dinâmicas.
4. ~~Gerador de Contraproposta~~ — **Implementado na v1.2** com e-mail de negociação via LLM.
5. **OCR para PDFs escaneados** — Integração com serviço de OCR para contratos digitalizados como imagem.
6. **Score numérico de risco** — Nota de 0 a 100 calculada pela severidade dos pontos de atenção.

---

*Documentação atualizada em Maio de 2026. LexRay v1.2 — Categorias Dinâmicas + Gerador de Contraproposta.*
