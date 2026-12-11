# Issues — melhorias do registro de gastos

Rascunhos para abrir no GitHub (gabwestside/wstside). Contexto: seção 4.6 e 7.1 do `WstSide-STATUS-ROADMAP.md`.

---

## 1. feat(finances/budget): editar um lançamento no histórico

Hoje só é possível excluir um lançamento em `BudgetEntriesList`; para corrigir valor, categoria, data, forma de pagamento ou descrição é preciso excluir e lançar de novo.

**Escopo**
- Botão de editar em cada item do histórico, abrindo o formulário (modal/sheet) preenchido.
- `updateFinanceEntryAction` reaproveitando `financeEntrySchema`, filtrando por `id` e `user_id`, com revalidação de `/finances/budget` e `/dashboard`.
- Mensagens nos quatro idiomas.

**Critérios de aceite**
- [ ] Editar qualquer campo de um lançamento e ver resumo, blocos e categorias atualizados.
- [ ] Erros de validação aparecem localizados, como no formulário de criação.
- [ ] Não é possível editar lançamento de outro usuário.

---

## 2. feat(finances/budget): modal com todas as informações da categoria

Ao tocar numa categoria (acordeão de `BudgetCategoryProgress`), abrir um modal com tudo sobre ela no mês.

**Escopo**
- Nome, bloco, orçamento mensal, gasto, restante e % usado.
- Valor pago com vale separado do valor em dinheiro.
- Lista dos lançamentos da categoria no mês.
- Avaliar: comparação com meses anteriores.

**Critérios de aceite**
- [ ] Modal acessível (foco, Esc, leitor de tela) e responsivo.
- [ ] Valores batem com `buildBudgetSummary`.
- [ ] Textos nos quatro idiomas.

---

## 3. feat(i18n): traduzir os nomes das categorias nos outros idiomas

Os nomes das categorias padrão (`DEFAULT_BUDGET_CATEGORIES`) são texto livre em inglês, gravados em `budget_categories.name`, e não mudam com o idioma.

**Escopo**
- Chave estável para as categorias padrão (ex.: coluna `key` ou slug) e tradução em `messages/*.json`.
- Categorias criadas/renomeadas pelo usuário continuam exibindo o nome livre.
- Migration para preencher a chave nas categorias já criadas.
- Aplicar no formulário, no acordeão, no histórico e nos cards.

**Critérios de aceite**
- [ ] Trocar o idioma muda o nome das categorias padrão em todas as telas.
- [ ] Nenhum dado existente é perdido.
- [ ] pt-BR, en, es e zh-CN com as mesmas chaves.

---

## 4. feat(finances/budget): resumo das faturas dos vales

Os gastos com vale-alimentação e vale-combustível já são somados à parte (`summary.vouchers`), mas não há um resumo por vale.

**Escopo**
- Para cada vale: total gasto no mês, lançamentos e categorias em que foi usado.
- Avaliar saldo/limite mensal do vale (valor recebido × gasto), se fizer sentido guardar o crédito do mês.

**Critérios de aceite**
- [ ] Totais conferem com os lançamentos de `food_voucher` e `gas_voucher` do mês.
- [ ] Gastos com vale continuam sem consumir a renda em dinheiro.

---

## 5. feat(finances/budget): card de vales

Mostrar um card de vales na página de Orçamento (junto aos cards de bloco), com o total do mês de cada vale e acesso ao resumo (issue de resumo das faturas dos vales).

**Critérios de aceite**
- [ ] Card exibe vale-alimentação e vale-combustível do mês selecionado.
- [ ] Estado vazio quando não houver gasto com vale.
- [ ] Usa tokens de tema e textos nos quatro idiomas.

---

## 6. feat(finances/budget): histórico com os últimos 10 e "Exibir todas"

`BudgetEntriesList` mostra todos os lançamentos do mês numa lista com rolagem.

**Escopo**
- Mostrar os 10 lançamentos mais recentes.
- Botão "Exibir todas" para ver o restante (expandir, página ou modal).
- Manter a contagem total no cabeçalho.

**Critérios de aceite**
- [ ] Com até 10 lançamentos, o botão não aparece.
- [ ] Ordem: data decrescente, depois criação decrescente.
- [ ] Textos nos quatro idiomas.

---

## 7. feat(auth): modal de confirmação ao sair ("Certeza?")

Hoje o logout acontece direto ao clicar em sair.

**Escopo**
- Modal de confirmação ("Tem certeza que deseja sair?") com Cancelar e Sair, usando `components/ui/dialog`.
- Aplicar em todos os pontos de logout (sidebar, menu mobile).

**Critérios de aceite**
- [ ] Cancelar mantém a sessão; confirmar faz logout e redireciona para o login no idioma atual.
- [ ] Acessível por teclado; textos nos quatro idiomas.

---

## 8. feat(finances): integrar com a planilha (Google Sheets) para trazer o histórico

O histórico anterior ao WstSide está na planilha *Financial Control '27*.

**Escopo**
- Importar lançamentos da planilha para `finance_entries`, mapeando categoria, valor (formato da planilha, `parseAmountExpression`), data e forma de pagamento.
- Definir se é importação única ou sincronização contínua.
- Evitar duplicar lançamentos ao importar de novo.
- Credenciais da API só no servidor.

**Critérios de aceite**
- [ ] Totais por mês e categoria batem com a planilha após a importação.
- [ ] Reimportar não gera duplicatas.
- [ ] Categorias não mapeadas são reportadas, não descartadas em silêncio.

---

## 9. chore(layout): retirar o aviso "V1 em progresso"

Remover o bloco "V1 em progresso" da `AppSidebar` (`Sidebar.v1Title` / `v1Description`), inclusive o tooltip da sidebar recolhida, e as chaves de tradução que ficarem sem uso.

**Critérios de aceite**
- [ ] O aviso não aparece na sidebar aberta nem recolhida.
- [ ] Nenhuma chave órfã nos quatro arquivos de mensagens.
