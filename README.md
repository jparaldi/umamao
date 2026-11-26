# Umamao 🧡

> **Precisou de uma mão? Chama o Umamao!**

## Integrantes

- Isaac Reyes Alvves de Abreu
- Gabriel Machado Violante
- João Pedro Viana Araldi

## Sobre o sistema

O **Umamao** é uma plataforma web que conecta clientes que precisam de serviços do dia a dia (como limpeza, serviços elétricos, hidráulicos, pintura, jardinagem, montagem de móveis e pequenos reparos) a profissionais disponíveis para realizá-los.

Funcionalidades previstas para o sistema:
- **Catálogo e busca:** listagem de profissionais por categoria (com ícones SVG do Google Material Symbols), localização, disponibilidade e avaliação.
- **Perfil e agenda do profissional:** exibição de especialidades, região atendida, avaliações e horários disponíveis.
- **Solicitação e confirmação de agendamento:** registro de pedidos pendentes pelo cliente e aceite ou recusa pelo painel do profissional.
- **Integração com WhatsApp:** geração automática de link (`wa.me`) com mensagem pré-preenchida contendo serviço e data após a confirmação do agendamento.
- **Avaliações pós-serviço:** registro de estrelas e comentários vinculados exclusivamente a atendimentos concluídos.

## Estado atual e execução

O **MVP essencial** do Umamao está implementado ponta a ponta em Next.js App Router + PostgreSQL:
- **Contas e papéis (`/entrar`):** cadastro e login de **clientes** e **profissionais** com hash `scrypt` e sessões em cookies `HttpOnly`.
- **Busca e filtros (`/profissionais`):** busca por categoria, bairro/cidade informado manualmente, disponibilidade e avaliação, com ordenação por avaliação ou nome (sem filtro de preço), e profissionais demonstrativos claramente rotulados.
- **Perfil público (`/profissionais/[id]`):** apresentação, especialidades, região, horários livres e exemplos ilustrativos de trabalhos nos perfis demonstrativos, sem exposição pública de telefone ou e-mail.
- **Favoritos (`/favoritos`):** clientes autenticados podem salvar profissionais na busca ou no perfil e consultar/remover sua lista privada.
- **Agendamento e WhatsApp (`/meus-pedidos` e `/painel`):** cliente acompanha solicitações agrupadas por status (`pending`/`confirmed`/encerradas), profissional vê um resumo atualizado da agenda, gerencia disponibilidade e aceita ou recusa solicitações com prevenção atômica de conflitos no PostgreSQL, e o link de WhatsApp (`wa.me`) com serviço e data é liberado apenas após a confirmação.
- **Fluxos adicionais:** profissionais editam o próprio perfil; clientes enviam pedidos personalizados, solicitam cancelamento ou reagendamento de agendamentos confirmados e avaliam atendimentos após a conclusão ser confirmada por ambas as partes. Notificações internas avisam os participantes e podem ser marcadas como lidas.

```bash
npm ci
npm run dev
```

Abra http://localhost:3000. Para produção local: `npm run build` e `npm start`.
- **Banco de dados:** sem `DATABASE_URL` (nem `POSTGRES_URL`), o projeto utiliza PostgreSQL embarcado (`@electric-sql/pglite`) salvo em `.data/umamao-pg` e semeado com profissionais de demonstração rotulados (para habilitar login nas contas demonstrativas, defina `UMAMAO_DEMO_PASSWORD`). Para usar um servidor PostgreSQL externo localmente, configure `POSTGRES_PASSWORD` e `DATABASE_URL` conforme `.env.example` e suba `docker compose up -d`.
- **Deploy na Vercel com Supabase (PostgreSQL):** o backend já está integrado no próprio Next.js (`src/app/api/*`). Na Vercel, o disco local é somente leitura e efêmero, então conecte um banco PostgreSQL gerenciado (ex.: **Supabase** pela integração oficial da Vercel, que injeta `POSTGRES_URL` automaticamente, ou configure `DATABASE_URL` manualmente usando a string do **Transaction Pooler**, porta `6543`, compatível com IPv4). Na primeira requisição, o schema PostgreSQL (com Row Level Security habilitado nas tabelas públicas) e os dados demonstrativos são criados automaticamente; valide em `/api/health`.
- Veja [a especificação e plano do MVP](specs/003-mvp-marketplace-booking/plan.md) e [as verificações realizadas](specs/003-mvp-marketplace-booking/verification.md).
- Veja a [especificação dos fluxos adicionais](specs/004-marketplace-workflow-expansion/spec.md) e o [roteiro para testar cada recurso](docs/WORKFLOW-EXPANSION-TESTING.md).

## Tecnologias

- **Frontend:** React + Next.js App Router + TypeScript, CSS Modules e fontes locais.
- **Backend:** Next.js no servidor, com regras de domínio, autenticação por sessão e serviços de aplicação.
- **Banco:** PostgreSQL; PGlite é usado localmente e `DATABASE_URL` permite conectar um PostgreSQL externo.
- **Linguagem:** TypeScript (Node.js LTS) para tipagem estática e compartilhamento de regras de domínio.
- **Testes de Unidade e Cobertura:** [Vitest](https://vitest.dev/) com provedor `@vitest/coverage-v8`, configurado com *quality gate* mínimo de **80% de cobertura** (linhas, funções, branches e statements).
- **Análise Estática e Qualidade:** SonarQube Community Build / SonarScanner integrados via relatório `lcov.info`.
- **CI:** GitHub Actions configurado com matriz de execução automática em **Linux (`ubuntu-latest`), macOS (`macos-latest`) e Windows (`windows-latest`)** a cada commit e pull request.

## Uso de IA

Durante o desenvolvimento do projeto, ferramentas de Inteligência Artificial foram utilizadas como apoio em engenharia de software:
- **Google Gemini & OpenAI Codex (com Spec Kit / Graphify):** auxílio na estruturação modular do repositório, definição da especificação (`RFC.md` e governança), configuração da esteira multi-OS no GitHub Actions e elaboração de casos de teste unitários focados em comportamento e casos de borda.
- As verificações de cada incremento são registradas com seus resultados e limitações; o registro atual inclui testes de domínio/interface, build e testes no navegador.

## Execução dos testes

### Pré-requisitos
- **Node.js 22.12 ou superior** e **npm** instalados. A versão mínima atende aos requisitos das dependências e também está registrada em `.nvmrc`.

### Passo a passo local

1. Instale as dependências do projeto:
   ```bash
   nvm install
   nvm use
   npm ci
   ```

2. Execute a verificação de tipos e os testes com cobertura:
   ```bash
   npm run typecheck
   npm run test:coverage
   ```

Para configurar as ferramentas de desenvolvimento, consulte o [guia de instalação](docs/SETUP.md).

### Testes no navegador

```bash
npx playwright install chromium
npm run build
npm run test:e2e
```

O teste inicia e encerra um servidor de produção na porta 3100. Para usar um Chromium já instalado no Linux: `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/usr/bin/chromium npm run test:e2e`.
A suíte verifica teclado, modais, assets, reflow e acessibilidade automatizada; não substitui avaliação manual com leitor de tela.

## Estrutura do projeto

```text
umamao/
├── src/
│   ├── app/                  # Rotas e layout global do Next.js App Router
│   ├── components/
│   │   ├── brand/            # Componente reutilizável da marca Umamao
│   │   └── home/             # Tela inicial responsiva e estilos com escopo
│   └── domain/               # Regras de negócio independentes de UI (categorias, WhatsApp)
├── public/
│   ├── brand/                # Logo oficial otimizada e favicon
│   ├── icons/categories/     # Ícones SVG das categorias e licenças/proveniência
│   └── fonts/                # Fontes locais (DM Sans e Roboto) e licenças
├── tests/
│   ├── setup.ts              # Configuração compartilhada do ambiente de teste
│   ├── unit/                 # Testes unitários e de componentes (Vitest + RTL)
│   └── e2e/                  # Testes de navegador e acessibilidade (Playwright + axe)
├── docs/                     # Guias operacionais e setup de ambiente
└── specs/                    # Especificações, planos e verificações por incremento
```

## Fluxo de envio ao GitHub

A branch `master` possui a ruleset ativa **QoC enforcement rule** no GitHub:
- **Sem push direto na `master`:** crie uma branch de trabalho (ex.: `feat/minha-alteracao`), faça o push dela e abra um **Pull Request** (requer 1 aprovação, histórico linear e cobertura mínima).
- **Commits assinados obrigatórios:** todos os commits enviados à `master` precisam de assinatura verificada (SSH ou GPG) configurada no Git e cadastrada na conta do GitHub.
