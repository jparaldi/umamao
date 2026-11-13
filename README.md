# Umamao 🧡

> **Precisou de uma mão? Chama o Umamao!**

## Integrantes

- Isaac Reyes Alvves de Abreu
- Gabriel Machado Violante
- João Pedro Viana Araldi

## Sobre o sistema

O **Umamao** é uma plataforma web que conecta clientes que precisam de serviços do dia a dia (como limpeza, serviços elétricos, hidráulicos, pintura, jardinagem, montagem de móveis e pequenos reparos) a profissionais disponíveis para realizá-los.

Principais funcionalidades do sistema:
- **Catálogo e busca:** listagem de profissionais por categoria (com ícones SVG do Google Material Symbols), localização, disponibilidade e avaliação.
- **Perfil e agenda do profissional:** exibição de especialidades, região atendida, avaliações e horários disponíveis.
- **Solicitação e confirmação de agendamento:** registro de pedidos pendentes pelo cliente e aceite ou recusa pelo painel do profissional.
- **Integração com WhatsApp:** geração automática de link (`wa.me`) com mensagem pré-preenchida contendo serviço e data após a confirmação do agendamento.
- **Avaliações pós-serviço:** registro de estrelas e comentários vinculados exclusivamente a atendimentos concluídos.

## Tecnologias

- **Linguagem:** TypeScript (Node.js LTS) para tipagem estática e compartilhamento de regras de domínio.
- **Testes de Unidade e Cobertura:** [Vitest](https://vitest.dev/) com provedor `@vitest/coverage-v8`, configurado com *quality gate* mínimo de **80% de cobertura** (linhas, funções, branches e statements).
- **Análise Estática e Qualidade:** SonarQube Community Build / SonarScanner integrados via relatório `lcov.info`.
- **CI/CD:** GitHub Actions configurado com matriz de execução automática em **Linux (`ubuntu-latest`), macOS (`macos-latest`) e Windows (`windows-latest`)** a cada commit e pull request.

## Uso de IA

Durante o desenvolvimento do projeto, ferramentas de Inteligência Artificial foram utilizadas como apoio em engenharia de software:
- **Google Gemini & OpenAI Codex (com Spec Kit / Graphify):** auxílio na estruturação modular do repositório, definição da especificação (`RFC.md` e governança), configuração da esteira multi-OS no GitHub Actions e elaboração de casos de teste unitários focados em comportamento e casos de borda.
- Todas as regras de negócio, validações e configurações geradas com assistência de IA foram revisadas, executadas localmente e validadas pela suíte automatizada de testes antes de cada commit.

## Execução dos testes

### Pré-requisitos
- **Node.js** (versão 20 LTS ou 22 LTS) e **npm** instalados.

### Passo a passo local

1. Instale as dependências do projeto:
   ```bash
   npm install
   ```

2. Execute a verificação de tipos e os testes com cobertura:
   ```bash
   npm run typecheck
   npm run test:coverage
   ```

Para configurar as ferramentas de desenvolvimento, consulte o [guia de instalação](docs/SETUP.md).
