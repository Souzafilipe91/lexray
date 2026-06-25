# LexRay - Project TODO

## Database & Schema
- [x] Create analyses table for storing audit results per user
- [x] Generate and apply migration SQL

## Backend (tRPC + Server)
- [x] Install pdf-parse for PDF text extraction
- [x] Create PDF text extraction utility (server-side, discard file after extraction - LGPD)
- [x] Create LLM integration with structured JSON response for contract audit
- [x] Create tRPC procedure for contract upload and analysis (protected)
- [x] Create tRPC procedure for listing user analysis history (protected)
- [x] Create tRPC procedure for fetching single analysis detail (protected)
- [x] Create tRPC procedure for deleting an analysis (protected)
- [x] Write vitest tests for backend procedures

## Frontend - Theme & Layout
- [x] Configure dark corporate theme (index.css color palette)
- [x] Add professional font (Inter) via Google Fonts
- [x] Set ThemeProvider to dark mode

## Frontend - Landing Page
- [x] Hero section with LexRay branding and value proposition
- [x] OAB legal disclaimer section (mandatory, visible)
- [x] CTA button to start audit
- [x] Features/how-it-works section

## Frontend - Upload Page
- [x] PDF upload interface with drag-and-drop
- [x] File type validation (PDF only)
- [x] File size validation (max 10MB)
- [x] Loading state with progress feedback during AI processing

## Frontend - Risk Dashboard
- [x] Risk summary card with general overview
- [x] Traffic light color coding (red=ALTO, yellow=MEDIO, green=BAIXO)
- [x] Cards organized by category (Rescisão, Propriedade Intelectual, Responsabilidade Civil, Foro)
- [x] Each card shows: categoria, nivel_risco, clausula_original, explicacao_risco, sugestao_mercado
- [x] Missing clauses section (clausulas_faltantes)

## Frontend - History
- [x] Analysis history page listing past audits
- [x] Click to view full analysis detail
- [x] Delete analysis option

## Frontend - Auth
- [x] Login flow via OAuth for protected features
- [x] Auth-gated routes for upload, dashboard, and history

## Bugs
- [x] Fix "parse is not a function" error on /upload when analyzing PDF

## Export PDF Feature
- [x] Create HTML template for PDF report with dark mode styling
- [x] Create tRPC procedure to generate PDF from analysis data (server-side)
- [x] Add "Exportar PDF" button on the Dashboard page
- [x] Write vitest test for PDF export procedure

## Deploy & Documentation (v1.0)
- [x] Review and fix any remaining code issues for production
- [x] Create DEPLOY.md with full architecture documentation
- [x] Export code to GitHub repository
- [x] Create final checkpoint for Publish

## Dynamic Categories Refactor
- [x] Update shared/analysis.ts types: add tipo_documento, rename categoria to categoria_dinamica
- [x] Update drizzle schema: add tipoDocumento column to analyses table
- [x] Apply database migration for new column
- [x] Refactor System Prompt in llm-analysis.ts for dynamic categories
- [x] Update JSON Schema in llm-analysis.ts to match new structure
- [x] Update routers.ts to handle tipo_documento field
- [x] Update db.ts query helpers for new field
- [x] Refactor Dashboard.tsx: remove fixed categories, use dynamic .map()
- [x] Add tipo_documento subtitle below file name on Dashboard
- [x] Update PDF report template for dynamic categories
- [x] Update all vitest tests for new structure

## Polimento Final (v1.2)
- [x] Create tRPC procedure for generating negotiation email (Gerador de Contraproposta)
- [x] Add "Gerar E-mail de Negociação" button on Dashboard
- [x] Create modal to display generated email with "Copiar para Área de Transferência" button
- [x] Replace generic loading spinner with dynamic rotating messages during upload/analysis
- [x] Verify prompt dinâmico is correctly returning tipo_documento and categoria_dinamica
- [x] Verify persistência is saving all analysis data correctly with userId
- [x] Verify History page pulls data from DB and allows viewing past analyses
- [x] Update vitest tests for new contraproposta feature

## Bugs (v1.2)
- [x] Fix PDF export error on Dashboard (Puppeteer not available in Cloud Run production)
- [x] Replace Puppeteer with PDFKit (pure Node.js, no Chrome dependency)
- [x] Update tests for new PDF generation approach

## Anthropic SDK Integration (v1.4)
- [x] Install @anthropic-ai/sdk
- [x] Add ANTHROPIC_API_KEY secret via webdev_request_secrets
- [x] Refactor llm-analysis.ts: replace invokeLLM with Anthropic SDK (analyzeContract)
- [x] Refactor llm-analysis.ts: replace invokeLLM with Anthropic SDK (generateNegotiationEmail)
- [x] Use JSON prefill technique for structured output in analyzeContract
- [x] Update vitest tests to mock @anthropic-ai/sdk instead of invokeLLM
- [x] Verify TypeScript compiles clean
