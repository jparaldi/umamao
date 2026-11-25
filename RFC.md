# Umamao 🧡

> **Precisou de uma mão? Chama o Umamao!**

## 1. Visão do projeto

O **Umamao** é uma plataforma web que conecta pessoas que precisam de serviços do dia a dia a profissionais disponíveis para realizá-los. A proposta combina descoberta de profissionais, agendamento e avaliações em um único lugar, deixando a negociação e os detalhes do atendimento para o **WhatsApp**.

O nome faz referência a “uma mão” e a identidade visual terá um **mamão como mascote/ícone principal**.

**Objetivo imediato:** construir um MVP simples e demonstrável para a apresentação ao professor, com uma base que permita continuar o produto depois.

**Públicos:**
- **Cliente:** encontra profissionais, solicita agendamentos e avalia serviços concluídos.
- **Profissional:** divulga seus serviços, mostra trabalhos anteriores e administra sua agenda e solicitações.

## 2. Categorias iniciais

- Faxina e limpeza residencial
- Serviços elétricos
- Serviços hidráulicos (encanador)
- Montagem de móveis
- Pintura
- Jardinagem
- Pequenos reparos domésticos

As categorias serão apresentadas com **ícones do Google em SVG** (por exemplo, Material Symbols), com uma identidade visual consistente. A lista pode ser reduzida no MVP para facilitar a demonstração.

## 3. Ideias selecionadas

| Nº | Funcionalidade | Como deve funcionar |
|---|---|---|
| 1 | Busca por localização | Buscar profissionais por bairro, cidade ou região atendida; começar com localização informada manualmente. |
| 2 | Filtros | Filtrar por categoria, avaliação, localização e disponibilidade; ordenar por avaliação ou nome. **Sem filtro de preço no MVP.** |
| 3 | Categorias com ícones | Exibir catálogo de serviços com ícones Google em SVG. |
| 5 | Solicitação personalizada | Cliente descreve um serviço que não encontrou no catálogo; a plataforma registra a necessidade para possível atendimento. |
| 6 | Perfil público | Foto, apresentação, especialidades, região de atendimento, avaliações e disponibilidade do profissional. |
| 7 | Portfólio | Fotos e descrições de trabalhos anteriores no perfil do profissional; a versão atual mostra apenas exemplos textuais ilustrativos para perfis demonstrativos, sem upload de fotos reais. |
| 8 | Selo de verificação | Selo para profissionais efetivamente verificados, com critérios claros. |
| 9 | Avaliações detalhadas | Estrelas, comentário e critérios como pontualidade, qualidade e comunicação. |
| 10 | Favoritos | Cliente salva profissionais para consultar ou contratar novamente. |
| 11 | Calendário interativo | Cliente consulta dias/horários publicados pelo profissional e escolhe uma opção disponível. |
| 12 | Confirmação do agendamento | A solicitação fica **pendente** até ser aceita ou recusada pelo profissional. |
| 13 | WhatsApp integrado | Após confirmação, botão abre conversa com mensagem pré-preenchida incluindo serviço e data. |
| 14 | Histórico | Listar serviços futuros, concluídos e cancelados para cliente e profissional. |
| 15 | Reagendamento/cancelamento | Permitir solicitar uma alteração de data ou cancelar um serviço. |
| 17 | Serviço urgente | Opção **“Preciso de uma mão agora!”** para encontrar profissionais com disponibilidade imediata. |
| 19 | Painel do profissional | Editar perfil e portfólio, configurar disponibilidade e gerenciar solicitações. |

## 4. Escopo proposto para o MVP

A seleção acima é o **banco de ideias**, não a obrigação de implementar tudo antes da apresentação. Para o MVP funcionar de ponta a ponta, a prioridade sugerida é:

### Essencial — implementar primeiro

- [x] Autenticação básica e perfis de **cliente** e **profissional**.
- [x] Página inicial com categorias e ícones SVG do Google (**3**).
- [x] Listagem e busca por categoria e localização informada (**1**).
- [x] Filtros de avaliação e disponibilidade, sem preço (**2**).
- [x] Perfil público do profissional (**6**).
- [x] Disponibilidade por dia e horário (**11**).
- [x] Cliente solicita agendamento; profissional confirma ou recusa (**12**).
- [x] Botão que abre o WhatsApp com mensagem pré-preenchida (**13**).
- [x] Painel básico do profissional para disponibilidade e solicitações (**19**).

### Segunda camada — se houver tempo

- [ ] Portfólio com fotos (**7**).
- [x] Favoritos (**10**) — clientes podem salvar profissionais e consultar sua lista privada.
- [ ] Histórico de solicitações e serviços (**14**).
- [ ] Cancelamento e solicitação de reagendamento (**15**).
- [ ] Avaliação em estrelas e comentário **após conclusão confirmada** (**9**).
- [ ] Solicitação personalizada de serviço (**5**) — inicialmente pode ser apenas um formulário salvo na plataforma, sem distribuição automática para profissionais.

### Evoluções — próximas versões

- [ ] Verificação real de identidade/documentos e selo de profissional verificado (**8**). Não exibir um selo como verificado sem verificação de fato.
- [ ] Atendimento urgente com disponibilidade em tempo real (**17**). É mais complexo que exibir uma agenda comum.
- [ ] Administração da plataforma (**20**, interessante, mas **fora do MVP**): revisar cadastros, categorias, denúncias e avaliações.
- [ ] Faixas de preço, orçamento, filtros de preço e, possivelmente, pagamentos na plataforma — **fora do MVP**, se o projeto continuar.

## 5. Fluxo principal do usuário

1. O cliente acessa o Umamao.
2. Escolhe uma categoria ou busca pelo serviço desejado.
3. Filtra por região, disponibilidade e avaliações.
4. Abre o perfil de um profissional e consulta os horários livres.
5. Solicita um horário; o sistema registra o pedido como **pendente**.
6. O profissional recebe a solicitação no painel e a **aceita ou recusa**.
7. Após confirmação, o cliente pode abrir o **WhatsApp** com mensagem pré-preenchida para combinar preço, materiais e detalhes da execução.
8. O serviço é marcado como **concluído** na plataforma, possibilitando que o cliente deixe uma avaliação.

**Observação:** uma solicitação ainda pendente não deve bloquear permanentemente horários sem uma regra definida. É importante evitar dupla reserva após a confirmação.

## 6. Decisões de produto

- **Não intermediar preços ou pagamentos no MVP.** O orçamento é negociado diretamente com o profissional por WhatsApp.
- **Agendamento começa no site.** O WhatsApp é o canal para os detalhes do atendimento, não substitui o registro da solicitação.
- **Localização simples no início.** Bairro/cidade e regiões atendidas são suficientes; mapa e GPS podem esperar.
- **Avaliações vinculadas a serviços concluídos.** Não permitir avaliações livres de qualquer visitante.
- **Dados reais x demonstração.** Se houver profissionais fictícios ou agendamentos simulados na apresentação, identificá-los como dados de demonstração.
- **Privacidade.** Coletar apenas informações necessárias e evitar exposição pública de telefone, endereço residencial e documentos dos profissionais.

## 7. Identidade visual

- **Nome:** Umamao.
- **Conceito:** ajudar a encontrar “uma mão” quando se precisa de um serviço.
- **Mascote:** mamão estilizado, simpático, minimalista e reconhecível.
- **Ícones das categorias:** Google Material Symbols em SVG.
- **Tom de comunicação:** simples, próximo, confiável e acessível.
- **Frase provisória:** “Precisou de uma mão? Chama o Umamao!”.

## 8. Pontos para definir com a equipe

- Quais categorias terão prestadores fictícios para a demonstração?
- O profissional informa horários individuais ou intervalos de disponibilidade por dia?
- Como é registrada a conclusão de um serviço para liberar avaliações?
- O que acontece quando um profissional não responde a uma solicitação?
- A solicitação personalizada será visível a todos os profissionais ou apenas registrada para análise?
- Quais critérios de verificação serão usados quando o selo for implementado?