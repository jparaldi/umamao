# Teste manual da expansão do marketplace

Este roteiro cobre os recursos aditivos da especificação [004](../specs/004-marketplace-workflow-expansion/spec.md). Use duas janelas de navegador ou perfis separados para manter uma sessão de cliente e outra de profissional.

## 1. Preparar e executar

Use Node.js 22.12 ou superior. Na raiz do projeto:

```bash
npm ci
npm run dev
```

Abra <http://localhost:3000>. Crie contas de teste próprias pela interface; não é necessário configurar senha para contas demonstrativas. Use e-mails diferentes em cada execução. O banco PGlite local persiste em `.data/umamao-pg`.

## 2. Testar perfil profissional

1. Na janela do profissional, abra `/entrar?role=professional` e crie uma conta.
2. No painel, altere nome, região, apresentação, WhatsApp e categorias em **Meu perfil profissional**; salve.
3. Abra o perfil público por uma busca e confirme que nome, região, apresentação e categorias foram atualizados.
4. Confirme que e-mail e WhatsApp não aparecem publicamente. O telefone deve continuar disponível apenas na ação de WhatsApp após confirmação de agendamento.
5. Teste campos vazios, telefone inválido e nenhuma categoria selecionada: o perfil não deve ser salvo e deve explicar o erro.

## 3. Testar pedido personalizado

1. Com a sessão de cliente, abra o perfil público de um profissional e use **Precisa de um serviço personalizado?**.
2. Envie um resumo e uma descrição; confirme a mensagem de sucesso em **Meus pedidos**.
3. Na janela do profissional, abra o menu **Notificações**. Confirme o novo aviso, marque-o como lido e confira a atualização do contador.
4. Em **Pedidos personalizados**, aceite o pedido. Repita com outro pedido e recuse-o.
5. Volte à janela do cliente e confirme o status correspondente. O pedido personalizado não deve reservar um horário nem gerar link do WhatsApp.

## 4. Testar cancelamento e reagendamento

1. O profissional deve publicar dois horários futuros sem sobreposição.
2. O cliente solicita um horário e o profissional o aceita; confirme que o WhatsApp só aparece depois desse aceite.
3. No cliente, solicite reagendamento para o outro horário. Enquanto aguarda, o agendamento original continua confirmado e o pedido fica marcado como pendente.
4. No profissional, use o aviso recebido e aceite ou recuse. Se aceitar, confira a nova data em **Meus pedidos**; se recusar, confirme que a data original continua.
5. Confirme outro agendamento e solicite cancelamento. O profissional pode aceitar ou recusar; o estado final deve refletir a decisão sem apagar o histórico.
6. Tente solicitar outra alteração enquanto houver uma pendente; o sistema deve impedir uma segunda solicitação simultânea.

## 5. Testar conclusão e avaliação

1. Após o término do horário de um atendimento confirmado, o profissional propõe a conclusão no painel.
2. A conclusão fica aguardando confirmação do cliente. O profissional não pode propô-la antes do horário terminar.
3. O cliente confirma em **Meus pedidos**. Só então aparece o formulário de avaliação.
4. Envie uma nota entre 1 e 5 e, opcionalmente, um comentário. Confirme que não é possível avaliar o mesmo atendimento novamente.
5. Abra o perfil público do profissional e confira a avaliação e a atualização da média. O perfil público não deve identificar o cliente nem exibir e-mail ou telefone.

## 6. Verificações automatizadas por etapa

Execute os testes focados conforme avançar:

```bash
# Perfil profissional
npm test -- tests/unit/professional-profile.test.ts tests/integration/professional-profile-service.test.ts tests/unit/professional-panel.test.tsx

# Pedidos personalizados e interface
npm test -- tests/unit/custom-service-request.test.ts tests/integration/custom-service-request-service.test.ts tests/integration/custom-service-request-api.test.ts tests/unit/profile-page.test.tsx

# Cancelamento, reagendamento, conclusão e avaliação
npm test -- tests/integration/booking-lifecycle.test.ts tests/integration/booking-lifecycle-api.test.ts tests/integration/booking-concurrency.test.ts tests/integration/schema.test.ts

# Notificações internas
npm test -- tests/integration/notifications-api.test.ts tests/unit/notifications-view.test.tsx
```

## 7. Pipeline completo antes de pedir revisão

```bash
npm run typecheck
npm run test:coverage
npm run build
npm run test:e2e
```

Se o Playwright ainda não tiver Chromium instalado, execute `npx playwright install chromium` uma vez. O E2E da expansão cobre edição de perfil, pedido personalizado, notificação e decisão profissional; os testes de integração cobrem autorização, transições, persistência e concorrência de reagendamento.

## 8. Revisão manual de acessibilidade

Com teclado, percorra os formulários, filtros, ações, notificações e links. Confirme foco visível, ordem coerente, rótulos associados, mensagens anunciadas e que o menu de notificações funciona por teclado. Faça também uma passagem com leitor de tela (por exemplo, NVDA no Windows ou VoiceOver no macOS). Os testes automatizados com axe não substituem essa verificação manual.
