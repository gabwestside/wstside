# WstSide — Análise técnica, status e roadmap

> **Life Operating System** — Sistema pessoal de organização financeira, rotina, metas, evolução física e desenvolvimento pessoal.

| Informação | Situação |
| --- | --- |
| Projeto | WstSide |
| Versão em desenvolvimento | V1 — MVP |
| Atualização deste documento | 11/12/2026 |
| Público inicial | Uso pessoal (um usuário), com arquitetura preparada para isolamento de dados por usuário |
| Stack | Next.js, TypeScript, Tailwind CSS, shadcn/ui, Supabase, next-intl, next-themes, Motion e Lucide |
| Etapa atual | Orçamento mensal (50/30/20) e registro diário de gastos e receitas implementados em `/finances/budget`; refinamento da experiência de lançamentos em andamento |
| Próxima entrega recomendada | Edição de lançamentos, histórico paginado e resumo dos vales; em seguida, integrar o orçamento ao dashboard |

**Escopo da análise:** este documento consolida as decisões, os códigos e os relatos de funcionamento discutidos durante o desenvolvimento. A seção 4.6 (orçamento e registro de gastos) foi conferida diretamente no código do repositório em 11/12/2026; as demais seções não. Não houve execução de testes, build ou consulta ao banco Supabase. Os status representam o progresso relatado ou o código apresentado, não uma certificação de funcionamento em produção. As fases, issues e modelos de dados futuros abaixo são propostas para organizar a continuidade do projeto.

---

## 1. Visão do produto

O WstSide pretende centralizar a gestão da vida pessoal em uma única aplicação, permitindo ao usuário entender sua situação atual, registrar atividades, definir objetivos e acompanhar sua evolução ao longo do tempo.

O projeto não deve ser apenas um gerenciador de despesas. A proposta é construir um painel integrado, com informações úteis para a tomada de decisão diária e uma camada de assistência inteligente chamada **WstIA**.

### 1.1. Pilares

| Pilar | Objetivo |
| --- | --- |
| Financeiro | Gerenciar patrimônio, contas, receitas, despesas, orçamento e evolução financeira. |
| Disciplina | Organizar tarefas, hábitos, consistência e cumprimento das responsabilidades diárias. |
| Físico | Acompanhar hábitos de saúde, atividades físicas e objetivos pessoais, em uma fase futura. |
| Metas e sonhos | Transformar objetivos de curto, médio e longo prazo em planos mensuráveis. |
| WstIA | Oferecer dicas diárias, análises contextualizadas e assistência nos diferentes pilares. |

### 1.2. Princípios de produto

- Mobile-first, sem perder qualidade de uso no desktop.
- Identidade visual própria, inspirada nas referências apresentadas, sem depender de reproduzir integralmente outra aplicação.
- Informações confiáveis, com distinção explícita entre dados reais, dados indisponíveis e demonstrações.
- Experiência consistente em todos os idiomas e temas.
- Privacidade e segurança desde a V1, mesmo no uso individual.
- Evolução incremental: concluir os fluxos essenciais antes de adicionar funcionalidades complexas.

---

## 2. Resumo executivo e diagnóstico

A fundação do WstSide está bem encaminhada. O projeto já possui uma estrutura de autenticação, navegação privada responsiva, sistema de temas, internacionalização e uma primeira implementação de patrimônio. O dashboard passou por uma reformulação para se aproximar da visão de produto.

O registro de gastos e receitas já é funcional: a aba **Orçamento** (`/finances/budget`) permite lançar movimentos do dia a dia por categoria, acompanhar o mês nos blocos 50/30/20, navegar entre meses e consultar/excluir o histórico, com dados persistidos no Supabase (`budget_categories` e `finance_entries`) e protegidos por RLS. O modelo foi inspirado na planilha *Financial Control '27*, que até então era a ferramenta de controle do usuário.

Entretanto, **a V1 ainda não está concluída**. Faltam edição de lançamentos, integração do orçamento ao dashboard, metas e rotina, além da validação de ponta a ponta.

O risco atual não é a ausência de interface, mas a distância entre a maturidade visual e a maturidade dos dados. O dashboard mais recente ainda utiliza indicadores provisórios, e a WstIA ainda é uma interface com recomendações baseadas em texto e regras simples, não uma integração efetiva com inteligência artificial.

**Recomendação:** congelar grandes mudanças cosméticas por enquanto, manter os padrões visuais estabelecidos e priorizar o domínio financeiro, a consistência de dados e os testes. A próxima evolução do dashboard deve acontecer em função dos dados que os módulos produzirem.

---

## 3. Stack tecnológica e decisões arquiteturais

| Tecnologia | Responsabilidade | Situação |
| --- | --- | --- |
| Next.js (App Router) | Roteamento, Server Components, Server Actions e Route Handlers | Base implementada; versão 16.2.4 apareceu nos prints de desenvolvimento, confirmar `package.json`. |
| TypeScript | Tipagem de componentes, entidades e regras de domínio | Em uso |
| Tailwind CSS | Layout responsivo e estilos utilitários | Em uso |
| shadcn/ui | Cards, botões, inputs, alertas, dropdowns e demais primitivas | Em uso |
| Supabase Auth | Autenticação e gerenciamento de sessão | Integração iniciada; fluxos precisam de testes completos |
| Supabase PostgreSQL | Persistência dos dados pessoais | `financial_accounts` utilizada; demais tabelas a validar ou implementar |
| Supabase SSR | Clientes server/browser e atualização de sessão | Base do template; composição do proxy precisa ser verificada |
| next-intl | Traduções, locale e navegação localizada | Estrutura implementada nos principais fluxos |
| next-themes | Seleção e persistência local de temas | Implementado conforme histórico |
| Motion (`motion/react`) | Animações dos formulários e transições | Em uso |
| Lucide React | Ícones | Em uso |
| SVG | Radar da visão geral do dashboard | Implementação inicial apresentada; dados e acessibilidade pendentes |
| WstIA | Camada de recomendações e futura IA | Protótipo baseado em regras/textos; provedor ainda não definido |

O projeto foi iniciado a partir do template:

```bash
npx create-next-app -e with-supabase
```

### 3.1. Direção arquitetural

Adotar um **monólito modular** com Next.js e Supabase, adequado ao uso individual e à evolução gradual. Não há necessidade de microsserviços, filas externas ou infraestrutura própria de IA nesta etapa.

- Server Components para leitura autenticada, composição de páginas e traduções no servidor.
- Client Components somente onde houver interação, estado, animação ou APIs do navegador.
- Server Actions para mutações de domínio e Route Handlers para callbacks e integrações HTTP.
- Regras de negócio e validação centralizadas em módulos de domínio, sem duplicação entre componentes.
- PostgreSQL como fonte de verdade dos dados persistidos.
- RLS como proteção de acesso aos registros, além das verificações na aplicação.

### 3.2. Estrutura de referência

A árvore abaixo reúne os caminhos discutidos e as extensões recomendadas; não é uma listagem verificada do repositório. `*` marca exemplos de arquivos ou diretórios a consolidar/criar, conforme necessidade.

```text
wstside/
├── app/
│   ├── layout.tsx
│   ├── page.tsx
│   ├── not-found.tsx
│   ├── globals.css
│   ├── actions/
│   │   └── auth.ts
│   └── [locale]/
│       ├── layout.tsx
│       ├── page.tsx
│       ├── not-found.tsx
│       ├── [...rest]/page.tsx
│       ├── auth/
│       │   ├── login/
│       │   ├── sign-up/
│       │   ├── sign-up-success/
│       │   ├── forgot-password/
│       │   ├── update-password/
│       │   ├── confirm/route.ts
│       │   └── error/
│       ├── protected/                 # compatibilidade com o starter, se mantida
│       └── (app)/
│           ├── layout.tsx
│           ├── dashboard/page.tsx
│           ├── finances/
│           │   ├── page.tsx
│           │   └── actions.ts
│           ├── goals/
│           ├── routine/
│           ├── menu/
│           └── wstia/ *
├── components/
│   ├── auth/
│   ├── layout/
│   ├── dashboard/
│   ├── finances/
│   ├── settings/
│   ├── goals/ *
│   ├── routine/ *
│   ├── ui/
│   └── theme-provider.tsx
├── i18n/
│   ├── routing.ts
│   ├── navigation.ts
│   └── request.ts
├── lib/
│   ├── supabase/
│   ├── themes.ts
│   ├── formatters.ts
│   ├── utils.ts
│   ├── finances/ *
│   ├── routine/ *
│   ├── goals/ *
│   └── wstia/ *
├── messages/
│   ├── pt-BR.json
│   ├── en.json
│   ├── es.json
│   └── zh-CN.json
├── supabase/migrations/ *
├── tests/ *
├── proxy.ts
├── README.md
└── SKILLS.md
```

Não é necessário criar pastas vazias antecipadamente. Manter a organização do projeto atual e introduzir novos diretórios quando houver responsabilidade concreta. A existência e o conteúdo atual de `README.md` e `SKILLS.md` devem ser conferidos; ambos já foram solicitados durante o desenvolvimento.

---

## 4. O que já foi desenvolvido

Legenda de status utilizada neste documento:

- **[x] Implementação encaminhada:** código apresentado ou funcionamento relatado; não implica validação completa.
- **[~] Parcial:** existe interface, lógica inicial ou pendência de integração/revisão.
- **[ ] Pendente:** não há implementação funcional demonstrada no histórico.

### 4.1. Fundação e navegação

- [x] Criação do projeto com template Next.js + Supabase.
- [x] Separação de rotas públicas e protegidas.
- [x] Layout privado com `PrivateAppLayout` e `AppShell`.
- [x] `AppSidebar` para desktop e `BottomNav` para mobile.
- [x] Rotas base `/dashboard`, `/finances`, `/routine`, `/goals` e `/menu`.
- [x] Componente de loading e uso de `Suspense` na área privada.
- [~] Revisão do proxy, redirects, hidratação e configuração de Cache Components após os ajustes de internacionalização.

### 4.2. Autenticação

- [x] Login por e-mail e senha, com Server Action e mensagens traduzidas.
- [x] Cadastro de usuário com nome, e-mail, senha e confirmação de senha.
- [x] Tela de sucesso de cadastro e orientação para confirmação por e-mail.
- [x] Tela de recuperação de senha e estado de sucesso do envio.
- [x] Tela de atualização de senha.
- [x] Tela de erro de autenticação localizada.
- [x] Telas 404 com identidade visual própria, fallback global e proposta de catch-all localizado.
- [x] `AuthPageShell` compartilhado entre as telas públicas.
- [x] `AuthLanguageSwitcher` compacto com dropdown do shadcn/ui.
- [~] Callback `/auth/confirm` com verificação OTP e redirects localizados: código proposto, fluxo real de e-mail a validar.
- [~] Logout localizado e proteção das rotas: integração discutida, validar no código final.
- [ ] Testes ponta a ponta de cadastro, confirmação, recuperação, sessão expirada, logout e acesso direto a rotas privadas.

**Observação:** o projeto terá inicialmente um único usuário. Antes do deploy público, decidir se haverá bloqueio de novos cadastros ou outra forma de restringir a criação de contas. Não basta esconder o botão de cadastro na interface.

### 4.3. Design system e temas

- [x] Tokens semânticos de cores e superfícies, como `ws-app-bg`, `ws-surface`, `ws-border`, `ws-primary`, `ws-primary-soft`, `ws-heading` e `ws-muted`.
- [x] Tema padrão e temas alternativos com `next-themes`.
- [x] Seletor de temas com prévia de cores e indicação do tema ativo.
- [x] Configurações responsivas e internacionalizadas.
- [x] Padronização visual dos principais componentes e telas apresentados.
- [~] Revisão de contraste, navegação por teclado, foco visível, telas pequenas e `prefers-reduced-motion` em todos os temas.

Temas implementados no catálogo apresentado:

| Identificador | Tema |
| --- | --- |
| `theme-wstside-light` | WstSide Light — padrão claro, verde e minimalista |
| `theme-wstside-dark` | WstSide Dark — escuro com verde esmeralda |
| `theme-christmas` | Natal — verde pinheiro, vermelho e dourado |
| `theme-space-odyssey` | Odisseia Espacial — azul profundo, roxo e ciano |
| `theme-spider` | Aranha Urbana — vermelho e azul |

A persistência de tema é local ao navegador na implementação atual; sincronização entre dispositivos ainda não foi demonstrada.

### 4.4. Internacionalização (i18n)

- [x] `next-intl` integrado ao App Router com segmento `[locale]`.
- [x] Arquivos de mensagens para português brasileiro, inglês, espanhol e chinês simplificado.
- [x] Wrappers `Link`, `usePathname`, `useRouter` e `redirect` para navegação localizada.
- [x] Seleção de idioma na tela de configurações e nas telas públicas de autenticação.
- [x] Correção relatada dos problemas de duplicação de prefixo na URL e divergência entre traduções de Server e Client Components.
- [x] Traduções apresentadas para navegação, sidebar, configurações, temas, auth, dashboard e patrimônio.
- [x] Formatação localizada de valores monetários nas telas financeiras discutidas.
- [~] Metadata localizada: implementação apresentada; houve revisão posterior para contornar bloqueio de renderização. Consolidar a fonte única das traduções.
- [ ] Validar `lang` do HTML, todos os redirects de Server Actions, emails, erros e fallback de locale.
- [ ] Automatizar a verificação de paridade de chaves e placeholders ICU nos quatro idiomas.

| Idioma | Locale | Exemplo de URL |
| --- | --- | --- |
| Português brasileiro | `pt-BR` | `/dashboard` |
| Inglês | `en` | `/en/dashboard` |
| Espanhol | `es` | `/es/dashboard` |
| Chinês simplificado | `zh-CN` | `/zh-CN/dashboard` |

O padrão de prefixo discutido é `localePrefix: 'as-needed'`, com `pt-BR` como idioma padrão. Utilizar `zh-CN`, e não `zh-CH`.

**Regra de domínio:** idioma, moeda e fuso horário são configurações distintas. Mudar a interface para inglês ou chinês não converte os saldos em reais para dólares ou yuans.

### 4.5. Finanças e patrimônio

- [x] Tela financeira inicial.
- [x] Formulário `FinancialAccountForm` para nome, tipo e valor atual.
- [x] Lista `FinancialAccountsList` com estado vazio, categoria traduzida e exclusão.
- [x] Leitura da tabela `financial_accounts` filtrada pelo usuário autenticado.
- [x] Cards de patrimônio total, quantidade de registros, reservas e investimentos.
- [x] Componentes e textos principais integrados ao next-intl.
- [~] Criação e exclusão por Server Actions: uso apresentado, revisar validações, revalidação, feedback localizado e RLS.
- [ ] Edição/arquivamento de contas, definição do saldo inicial e política de ajustes de saldo.
- [ ] Migração das categorias persistidas em português para identificadores estáveis.
- [x] Navegação por abas entre **Orçamento** e **Patrimônio** (`FinancesTabs`).
- [x] Cadastro funcional de receitas e despesas — ver 4.6.
- [~] Extrato e resumo mensal — histórico do mês e resumo por bloco/categoria implementados; filtros e edição pendentes.

### 4.6. Orçamento mensal e registro de gastos diários

Implementado na rota `/[locale]/(app)/finances/budget`, com base na planilha *Financial Control '27*. É o primeiro fluxo financeiro de uso diário do WstSide.

**Banco de dados** — migration `supabase/migrations/20261202120000_monthly_budget.sql`:

| Tabela | Responsabilidade |
| --- | --- |
| `budget_categories` | Categorias do usuário, com `block` (`essential`, `non_essential`, `investment`, `income`), orçamento mensal (`numeric(12,2)`), ordem e flag `is_active`. Nome único por usuário. |
| `finance_entries` | Lançamentos: categoria, valor positivo (`numeric(12,2)`), data (`entry_date`), forma de pagamento (`debit`, `credit_card`, `food_voucher`, `gas_voucher`, `cash`) e descrição opcional. Índice por usuário/data. |

RLS habilitada nas duas tabelas, com política de dono (`auth.uid() = user_id`). Em `finance_entries`, o `WITH CHECK` também exige que a categoria pertença ao usuário. Excluir uma categoria com lançamentos é bloqueado (`on delete restrict`).

**Domínio** — `lib/finances/budget.ts` e `lib/validations/finances.ts`:

- [x] Blocos e metas 50/30/20 (`BLOCK_TARGETS`); o orçamento de investimentos é o que sobra da renda após essenciais e não essenciais, como na planilha.
- [x] Catálogo inicial com 33 categorias da planilha (`DEFAULT_BUDGET_CATEGORIES`), criado pela action `seedBudgetCategoriesAction` via `BudgetSetupCard` quando o usuário ainda não tem categorias.
- [x] Parser de valores no formato da planilha (`parseAmountExpression`): aceita `25,90`, `1.029,17`, `R$` e somas como `10 + 15,50`, com arredondamento em centavos.
- [x] Validação server-side com Zod (`financeEntrySchema`): categoria UUID, valor positivo, data `YYYY-MM-DD`, forma de pagamento do catálogo e descrição até 140 caracteres.
- [x] Mês selecionado por `?month=YYYY-MM`, com fallback para o mês corrente no fuso `America/Sao_Paulo`; data padrão do lançamento é hoje (mês atual) ou dia 1 (outros meses).
- [x] Resumo do mês (`buildBudgetSummary`): renda recebida × prevista (base = recebida, ou prevista enquanto nada foi recebido), gasto e orçamento por bloco e categoria, participação de cada bloco na renda, total alocado e saldo a alocar.
- [x] Gastos com vale-alimentação e vale-combustível são registrados e somados à parte (`vouchers`), sem consumir a renda em dinheiro.

**Server Actions** — `app/[locale]/(app)/finances/budget/actions.ts`:

- [x] `createFinanceEntryAction`: valida, confere sessão, insere e devolve mensagens localizadas de sucesso/erro por campo.
- [x] `deleteFinanceEntryAction`: exclusão filtrada por `id` e `user_id`.
- [x] Revalidação de `/finances/budget` e `/dashboard` após mutações.

**Interface** — `components/finances/budget-*`:

- [x] `BudgetMonthNavigator`: navegação entre meses.
- [x] `BudgetEntryForm`: formulário de lançamento rápido (categoria agrupada por bloco, valor, data, forma de pagamento, descrição), com `useActionState` e feedback de envio. No mobile aparece primeiro.
- [x] `BudgetBlockCards`: cards dos blocos com gasto × orçamento e meta 50/30/20.
- [x] `BudgetCategoryProgress` + `BudgetCategoryAccordion`: progresso por categoria em acordeão por bloco, indicando valor pago com vale.
- [x] `BudgetEntriesList`: histórico do mês com cor do bloco, badge da forma de pagamento, data, descrição, receitas destacadas e exclusão.
- [x] Estados de carregamento (`loading.tsx`), erro de leitura e ausência de categorias.
- [x] Textos traduzidos nos quatro idiomas (`Finances.budget.*`), exceto os nomes das categorias.

**Limitações conhecidas** (as que viraram issue estão na seção 7.1):

- [ ] Não é possível editar um lançamento; é preciso excluir e lançar de novo.
- [ ] Exclusão de lançamento sem confirmação.
- [ ] Nomes das categorias são texto livre em inglês, vindos da planilha; não mudam com o idioma.
- [ ] Histórico mostra todos os lançamentos do mês numa lista com rolagem, sem paginação.
- [ ] Totais dos vales são calculados, mas não há card ou resumo de fatura dedicado.
- [ ] Não há gestão de categorias (criar, editar, arquivar, ajustar orçamento) nem uma visão detalhada de cada categoria.
- [ ] Histórico anterior ao WstSide continua só na planilha.
- [ ] Cartão de crédito é apenas uma forma de pagamento; não há fatura, fechamento ou vencimento.
- [ ] Orçamento ainda não alimenta o dashboard (capital, fluxo recente, dica WstIA).
- [ ] Sem testes automatizados de `parseAmountExpression` e `buildBudgetSummary`.

**Relação com o modelo proposto na seção 8:** `finance_entries` cumpre hoje o papel da tabela `transactions` proposta, mas sem vínculo com `financial_accounts`. Patrimônio e orçamento são independentes: lançamentos não alteram saldos de contas. Isso evita dupla contabilização por enquanto, mas a decisão precisa ser registrada antes de ligar o capital do dashboard aos lançamentos.

### 4.7. Dashboard reformulado

A dashboard foi redesenhada a partir das referências visualizadas, com composição modular e internacionalização. Os cinco componentes apresentados são:

| Componente | Responsabilidade |
| --- | --- |
| `DashboardMetricCard` | Indicador de capital, dias invicto e domínio do dia. |
| `DashboardOverviewCard` | Gráfico radar e indicadores dos pilares. |
| `DashboardDreamsCard` | Estado das metas e sugestões de sonhos. |
| `DashboardRecentFlowCard` | Exibição do fluxo financeiro recente. |
| `DashboardWstIaTipCard` | Dica contextual e acesso a uma ação recomendada. |

Status de dados na versão discutida:

| Informação | Estado atual |
| --- | --- |
| Saudação e identificação do usuário | Derivadas da sessão/dados do usuário |
| Data | Formatada com `Intl.DateTimeFormat`; falta definir o fuso de negócio |
| Capital | Calculado com os saldos de `financial_accounts` |
| Dias invicto | Provisório (`0`), sem cálculo de rotina real |
| Domínio do dia | Provisório (`0%`), sem cálculo de tarefas real |
| Radar financeiro | Fórmula heurística, sem regra de avaliação validada |
| Radar físico e disciplina | Provisórios (`0`) |
| Radar WstIA | Valor heurístico, sem métrica real de IA |
| Meus sonhos | Estado vazio e sugestões estáticas |
| Fluxo recente | Registros de patrimônio apresentados provisoriamente como entradas |
| Dica WstIA | Regra 50/30/20 e texto condicionado ao capital; sem IA generativa |

**Atenção:** saldo patrimonial não é receita. A composição atual do fluxo recente pode confundir o usuário porque trata contas cadastradas como `income`. Substituir por transações reais ou por um histórico explicitamente identificado como cadastro de patrimônio. Quando não houver informação suficiente, exibir estado vazio ou “sem dados”, em vez de apresentar zero ou uma pontuação arbitrária como se fosse um indicador real.

---

## 5. Checklist do escopo original da V1

Este é o acompanhamento das onze entregas definidas no início, usando critérios funcionais e não apenas a existência da tela.

| Entrega original | Status | O que falta para considerar concluída |
| --- | --- | --- |
| Login | [x] | Testar autenticação, erros, redirects e sessão nos quatro idiomas. |
| Cadastro | [x] | Validar confirmação real de e-mail, configuração do Supabase e comportamento de conta existente. |
| Dashboard inicial | [~] | Consolidar layout mobile, substituir dados fictícios e integrar os módulos. |
| Menu mobile | [x] | Testar em viewport estreito, safe area e navegação localizada. |
| Sidebar desktop | [x] | Testar rotas, estados ativos, logout e acessibilidade. |
| Cadastro de patrimônio atual | [x] | Verificar regras de validação, RLS, consistência de valores e CRUD conforme escopo. |
| Cadastro de receitas | [x] | Lançamento em categorias do bloco `income`. Falta edição e decidir o impacto no saldo patrimonial. |
| Cadastro de despesas | [x] | Lançamento diário por categoria e forma de pagamento. Falta edição, confirmação de exclusão e testes. |
| Resumo mensal | [~] | Agregações reais por bloco/categoria e navegação entre meses prontas; falta levar o resumo ao dashboard e resumir os vales. |
| Metas financeiras simples | [ ] | Implementar criação, edição e acompanhamento de progresso. |
| Rotina diária simples | [ ] | Implementar tarefas, conclusão diária, progresso e streak. |

> A V1 permanece em desenvolvimento. Não atribuir um percentual de conclusão sem estimativa de esforço, critérios de aceite e verificação do código.

---

## 6. Débitos técnicos e riscos prioritários

| Prioridade | Problema | Ação recomendada |
| --- | --- | --- |
| P0 | Isolamento dos dados pessoais não demonstrado por testes | Revisar RLS, políticas de SELECT/INSERT/UPDATE/DELETE e ownership em todas as actions. |
| P0 | Callback de autenticação depende da configuração dos templates de e-mail | Validar `token_hash`, tipo OTP, confirmação e recuperação; usar destinos internos permitidos; evitar mensagens internas em URL. |
| P0 | Valores financeiros podem ser interpretados incorretamente conforme o locale | Orçamento já usa `parseAmountExpression` (formato BR) e `numeric(12,2)`; cobrir com testes, avaliar formato em outros locales e reaproveitar no patrimônio. |
| P1 | Nomes das categorias do orçamento são texto livre em inglês | Adotar chave estável traduzível para as categorias padrão, mantendo nome livre para categorias criadas pelo usuário. |
| P0 | Categorias de patrimônio acopladas a textos em português | Migrar dados e constraints; compartilhar catálogo de identificadores com actions, filtros e traduções. |
| P0 | Saldo e fluxo de caixa ainda sem regra integrada | Definir fonte de verdade do saldo e semântica de transações antes de adicionar operações financeiras. |
| P1 | `requestLocale` e dados de runtime já causaram erros de `Suspense` | Conferir boundaries, `i18n/request.ts`, catch-all e composição do proxy; validar em dev e build de produção. |
| P1 | Indicadores provisórios podem sugerir dados reais | Remover heurísticas arbitrárias e separar ausência de dados de resultado zero. |
| P1 | Chaves de tradução e helpers dispersos | Centralizar formatadores, catálogo de tipos, mensagens de validação e checagem automática de i18n. |
| P1 | Fuso horário e períodos de negócio não definidos | Definir preferência de timezone; proposta inicial: `America/Fortaleza`, mantendo independência em relação ao locale. |
| P1 | Ações destrutivas sem confirmação demonstrada | Confirmar exclusão, mostrar feedback, considerar arquivamento quando houver transações vinculadas. |
| P1 | Testes automatizados e pipeline não demonstrados | Configurar validação de lint, TypeScript, testes unitários, integração e E2E. |
| P2 | Responsividade do radar e temas ainda carece de auditoria | Ajustar labels longas, proporções, contraste, foco e acessibilidade do gráfico. |
| P2 | WstIA ainda sem arquitetura de geração e privacidade | Começar com recomendações determinísticas e evoluir para IA somente com controles adequados. |

### 6.1. Migração das categorias de patrimônio

Manter os identificadores internos independentes de idioma:

| Valor atual apresentado | Identificador proposto | Chave i18n existente |
| --- | --- | --- |
| `Conta corrente` | `checking_account` | `checkingAccount` |
| `Reserva` | `reserve` | `reserve` |
| `Investimento` | `investment` | `investment` |
| `Dinheiro físico` | `cash` | `cash` |
| `Outro` | `other` | `other` |

Sequência segura: inspecionar os valores e constraints reais, preparar migration versionada, atualizar registros, ajustar regras/constraints e adaptar formulário, lista, actions e agregações no mesmo ciclo de entrega. Se necessário, usar compatibilidade temporária para dados antigos. Não executar SQL destrutivo sem backup e verificação.

### 6.2. Consistência financeira

Definir se `balance` representa um saldo inicial ou saldo atual antes de criar `transactions`. Para a V1, recomenda-se um modelo baseado em **saldo de abertura + movimentos contabilizados**, com ajustes explícitos de saldo. Não somar receitas e despesas a um saldo que já inclui esses mesmos movimentos.

Usar `numeric` no PostgreSQL (por exemplo, `numeric(18,2)` para BRL), ou centavos inteiros com limites definidos. Nos cálculos de negócio, evitar depender de ponto flutuante binário para valores monetários. Transferências entre contas próprias alteram saldos individuais, mas não são receitas ou despesas do usuário. Não incluir transferências em receitas/despesas consolidadas.

---

## 7. Roadmap recomendado

### Fase 1 — Consolidar a fundação existente

**Objetivo:** preparar a implementação de novas funcionalidades sem perpetuar dívidas técnicas críticas.

- [ ] WST-001 — Revisar autenticação, callback, redirects, proxy e RLS.
- [ ] WST-002 — Consolidar i18n, formatadores, parser monetário e validação de mensagens.
- [ ] WST-003 — Padronizar os tipos de patrimônio e migrar os dados existentes.
- [ ] WST-004 — Definir a semântica de saldo inicial, saldo atual e ajustes patrimoniais; revisar CRUD de contas.
- [ ] WST-005 — Criar a base de migrations e testes essenciais.

**Critério de saída:** login e rotas protegidas funcionando nos quatro idiomas, dados isolados, patrimônio consistente e modelo financeiro documentado.

### Fase 2 — Finanças reais (núcleo da V1)

- [x] WST-006 — Tabela de lançamentos, constraints, índices e RLS (`finance_entries`).
- [x] WST-007 — Catálogo de categorias financeiras (`budget_categories`, blocos 50/30/20 + renda).
- [x] WST-008 — Server Actions e validação de receitas e despesas.
- [x] WST-009 — Formulário de lançamento responsivo e localizado.
- [~] WST-010 — Histórico e exclusão prontos; faltam edição, confirmação e paginação (ver 7.1).
- [x] WST-011 — Resumo mensal, seleção de período e agregações por bloco e categoria.
- [ ] WST-012 — Integrar capital e fluxo recente da dashboard aos dados reais; tratar erros e estados vazios.

**Critério de saída:** o usuário consegue cadastrar conta, registrar receita e despesa, alterar ou excluir uma transação, consultar extrato e conferir os resultados sem duplicidade de saldo.

### 7.1. Melhorias do registro de gastos (backlog atual)

Levantadas no uso diário da aba Orçamento. Cada item tem uma issue no GitHub.

| Item | Área |
| --- | --- |
| Editar um lançamento no histórico | Lançamentos |
| Modal com todas as informações de uma categoria | Categorias |
| Traduzir as categorias para os outros idiomas | i18n |
| Resumo das faturas dos vales | Vales |
| Card de vales | Vales |
| Histórico com os últimos 10 lançamentos e botão “Exibir todas” | Lançamentos |
| Modal de confirmação ao sair (“Certeza?”) | Navegação/Auth |
| Integração com a planilha (Google Sheets) para trazer o histórico | Integrações |
| Retirar o aviso “V1 em progresso” da sidebar | Layout |

### Fase 3 — Metas financeiras e meus sonhos (V1)

- [ ] WST-013 — Criar tabela `financial_goals`, validações e RLS.
- [ ] WST-014 — Implementar CRUD de metas, valor-alvo, prazo opcional e status.
- [ ] WST-015 — Registrar progresso da meta e definir se aportes são registros informativos ou alocações financeiras reais.
- [ ] WST-016 — Integrar metas ativas, progresso e estados vazios ao card “Meus sonhos”.

**Critério de saída:** criar uma meta, acompanhar seu progresso e concluí-la sem inflar ou reduzir patrimônio indevidamente.

### Fase 4 — Rotina e disciplina (V1)

- [ ] WST-017 — Criar modelo de tarefas/hábitos e registros diários.
- [ ] WST-018 — Implementar cadastro, listagem, edição e conclusão de tarefas do dia.
- [ ] WST-019 — Implementar cálculo de domínio do dia e dias invicto com fuso horário definido.
- [ ] WST-020 — Integrar indicadores reais de disciplina e rotina à dashboard.

**Critério de saída:** a rotina diária persiste entre sessões, não duplica conclusões e gera indicadores reproduzíveis.

### Fase 5 — Fechamento da V1

- [ ] WST-021 — Consolidar dashboard responsivo, dados reais e estados de indisponibilidade.
- [ ] WST-022 — Implementar dica diária determinística simples da WstIA, sem dependência de API de IA.
- [ ] WST-023 — Validar acessibilidade, quatro idiomas, cinco temas e navegação mobile/desktop.
- [ ] WST-024 — Executar testes de segurança, integração, E2E e build; preparar deploy e backup/recuperação.
- [ ] WST-025 — Atualizar README, SKILLS, documentação de migrations e publicar release V1.

A dica determinística é uma extensão leve da interface já criada; **IA generativa, saúde avançada e integrações externas não devem ser pré-requisitos para encerrar o MVP original**.

### Fase 6 — V1.1: evolução financeira e planejamento

- [x] Orçamento mensal por categoria (antecipado para a V1).
- [~] Regra 50/30/20 calculada com dados reais; percentuais ainda fixos no código.
- [ ] Transferências entre contas, se não incluídas antes, e histórico de ajustes de saldo.
- [ ] Despesas e receitas recorrentes.
- [ ] Evolução patrimonial histórica por período.
- [ ] Exportação de dados (CSV) e relatórios.
- [ ] Preferências persistidas por usuário: idioma, tema, moeda e timezone, conforme necessidade.

### Fase 7 — V2: evolução pessoal e WstIA integrada

- [ ] Módulo físico: objetivos de atividade, treinos e registros básicos de evolução.
- [ ] Rotina avançada: recorrência, planejamento semanal e histórico de consistência.
- [ ] Gráfico radar com metodologia de cálculo transparente e comparável.
- [ ] Área dedicada da WstIA (`/wstia`), com histórico de dicas e feedback.
- [ ] Integração server-side com provedor de IA, se houver necessidade e orçamento.
- [ ] Recomendações contextualizadas por pilar e preferências do usuário.
- [ ] Notificações e lembretes, com controle do usuário.

### Fase 8 — Possibilidades futuras (sem compromisso de escopo)

PWA e experiência instalável, suporte offline seletivo, integrações de calendário, importação financeira, integração com serviços de saúde mediante autorização, widgets e expansão para outros usuários. Priorizar conforme uso real do WstSide.

---

## 8. Modelo de dados proposto

Existem hoje `financial_accounts`, `budget_categories` e `finance_entries` (ver 4.6). As demais entidades são sugestões; `transaction_categories` e `transactions` foram, na prática, substituídas por `budget_categories` e `finance_entries`.

| Entidade | Escopo | Responsabilidade |
| --- | --- | --- |
| `auth.users` | Base Supabase | Identidade autenticada (não gerenciar senhas em tabelas próprias). |
| `profiles` | V1.1 ou antes se necessário | Nome e preferências do usuário. |
| `financial_accounts` | V1 | Contas, ativos, reservas e saldo de abertura/valor de referência. |
| `transaction_categories` | V1 | Categorias de receitas e despesas, com códigos estáveis. |
| `transactions` | V1 | Movimentos financeiros e ajustes de saldo. |
| `financial_goals` | V1 | Objetivos financeiros e valores-alvo. |
| `goal_contributions` | V1, se necessário | Histórico de progresso/aportes, sem duplicar movimentações. |
| `routine_tasks` | V1 | Definições das tarefas/hábitos. |
| `routine_completions` | V1 | Conclusões por dia e tarefa. |
| `daily_tips` | V1.1/V2, se persistidas | Dicas diárias geradas por regras ou IA. |
| `workout_logs` | V2 | Registros de atividade física, conforme escopo posterior. |

### 8.1. Tabela `transactions` — proposta inicial

| Campo | Tipo sugerido | Finalidade |
| --- | --- | --- |
| `id` | uuid | Identificador da transação |
| `user_id` | uuid | Proprietário do registro |
| `account_id` | uuid | Conta financeira relacionada |
| `category_id` | uuid (conforme regra de categoria) | Classificação da transação |
| `type` | enum/check | `income`, `expense`, eventualmente `adjustment` com semântica definida |
| `description` | text | Descrição informada pelo usuário |
| `amount` | numeric(18,2) | Valor positivo para receitas/despesas; ajustes exigem direção explícita |
| `occurred_on` | date | Data financeira do movimento |
| `created_at` | timestamptz | Momento de criação |
| `updated_at` | timestamptz | Momento de alteração |

Regras: ownership coerente entre conta, categoria e transação; impedir registros com tipo inválido ou valor inadequado; definir comportamento de exclusão de contas com histórico; índices por usuário/data e conta/data. Se transferências forem introduzidas, modelá-las como operação vinculada e atômica, sem dupla contabilização no fluxo de caixa consolidado.

### 8.2. RLS e integridade

Todas as tabelas de dados pessoais devem possuir RLS e políticas adequadas por operação. Além de testar acesso anônimo, testar com dois usuários de teste e verificar que nenhuma leitura, mutação ou relacionamento permite acessar dados alheios. A chave de serviço jamais deve ser enviada ao navegador.

---

## 9. Métricas e evolução da dashboard

| Indicador | Regra recomendada |
| --- | --- |
| Capital | Soma dos saldos atuais dos ativos/contas incluídos; se houver passivos, distinguir ativos totais de patrimônio líquido. |
| Receitas mensais | Soma das receitas contabilizadas no período. |
| Despesas mensais | Soma das despesas contabilizadas no período. |
| Resultado mensal | Receitas menos despesas, sem contar transferências. |
| Taxa de economia | Resultado mensal / receitas, quando receitas forem maiores que zero; ausência de base deve ser indicada. |
| Domínio do dia | Tarefas previstas e concluídas / tarefas previstas no dia × 100; dia sem tarefas não equivale necessariamente a 0%. |
| Dias invicto | Sequência de dias elegíveis com todas as tarefas exigidas concluídas; definir dias sem tarefas, datas passadas e fuso. |
| Progresso de meta | Valor alocado / valor-alvo × 100, com definição de aportes e excedentes. |
| Radar financeiro | Métrica composta documentada, com base em orçamento, metas ou hábitos financeiros; não inferir saúde financeira apenas pelo valor patrimonial. |
| Radar físico e disciplina | Métricas baseadas em registros e objetivos definidos pelo usuário. |
| WstIA | Inicialmente apresentar recomendações e interações; incluir um eixo no radar somente se existir métrica útil e definida. |

A visão geral deverá permitir, futuramente, alternar dia/semana/mês onde o período fizer sentido. O SVG atual pode permanecer na V1; migrar para uma biblioteca de gráficos somente quando houver benefício claro de interação, acessibilidade ou manutenção.

### Ordem sugerida no mobile

1. Saudação e acesso rápido à WstIA quando disponível.
2. Máquina de capital.
3. Dias invicto.
4. Domínio do dia.
5. Meus sonhos.
6. Visão geral.
7. Fluxo recente.
8. Dica diária WstIA.

No desktop, preservar o grid de indicadores, radar e sonhos lado a lado e fluxo recente acompanhado da dica. As ordens propostas seguem as referências visuais; validar com o uso real.

---

## 10. WstIA — estratégia de implementação

### 10.1. Etapa inicial: motor determinístico de dicas

Não é necessário integrar um LLM para oferecer utilidade imediata. Criar um serviço que recebe um resumo estruturado de dados disponíveis e retorna uma recomendação localizada.

Exemplos de gatilhos propostos:

| Condição | Recomendação possível |
| --- | --- |
| Nenhuma conta cadastrada | Começar registrando o patrimônio. |
| Existem contas, mas não há movimentações | Registrar receitas e despesas para construir um histórico. |
| Existem receitas e despesas suficientes no período | Apresentar a regra 50/30/20 como referência flexível, não como obrigação. |
| Nenhuma meta ativa | Sugerir a criação de uma meta de reserva ou objetivo pessoal. |
| Rotina com tarefas pendentes | Incentivar o usuário a revisar suas prioridades do dia. |
| Há registros de atividades físicas (V2) | Oferecer uma sugestão geral de consistência, respeitando limites e descanso. |

Para ter uma dica realmente diária, definir a seleção por data local do usuário, evitar alterações aleatórias a cada refresh e prever comportamento quando os dados forem insuficientes. Registrar a origem da dica como `rule` quando ela for determinística. Não apresentar essa etapa como IA generativa personalizada.

### 10.2. Etapa posterior: IA contextual

```text
Dados autorizados do usuário
        ↓
Agregações e métricas confiáveis no servidor
        ↓
Motor de regras / provedor de IA (opcional)
        ↓
Validação da resposta e regras de segurança
        ↓
Dica localizada + ação sugerida + histórico opcional
```

Requisitos: chamadas server-side, segredo de API protegido, minimização de dados, controle de custo, limites de uso, timeout e fallback determinístico. Informar ao usuário quando dados forem processados externamente. Não conceder à IA autorização automática para movimentar dinheiro, alterar metas ou acessar registros sem controle. Recomendações de saúde e finanças devem ser contextualizadas, prudentes e não substituir orientação profissional quando necessária.

---

## 11. Padrões obrigatórios para novas funcionalidades

### Código e arquitetura

- TypeScript com tipos de domínio estáveis; evitar `any` e casts que substituam validação real.
- Reutilizar componentes de UI existentes e extrair componentes de domínio quando houver responsabilidade clara.
- Separar lógica de cálculo, acesso a dados e apresentação sem criar abstrações desnecessárias.
- Manter Server Components por padrão; restringir `'use client'` à interatividade.
- Validar no servidor todos os dados de mutações, mesmo com validação no cliente.
- Não armazenar tokens, senhas ou segredos em logs e URLs.
- Manter migrations versionadas e tipos de banco sincronizados.

### Design system

Usar os tokens semânticos do WstSide em vez de cores específicas de tema (`text-slate-*`, `bg-emerald-*` etc.) em componentes de domínio. Exceções conscientes são permitidas, como as cores da prévia de um tema. Respeitar os breakpoints, safe areas, foco, contraste, alvos de toque e preferência por movimento reduzido.

### Internacionalização

Todo texto de interface, feedback, tooltip, placeholder e `aria-label` deve ser localizado. Usar `useTranslations` em componentes interativos e `getTranslations` no servidor, respeitando boundaries de renderização. Usar os wrappers de `@/i18n/navigation` nas rotas localizadas. Identificadores persistidos nunca devem depender de traduções. Atualizar simultaneamente `pt-BR`, `en`, `es` e `zh-CN` e formatar datas, valores e plurais de modo consistente.

### Git e documentação

Proposta: uma issue por entrega coesa, branches curtas e commits convencionais (`feat:`, `fix:`, `refactor:`, `test:`, `docs:`). Antes de concluir uma issue, atualizar o roadmap, registrar migrations e decisões relevantes e executar as verificações necessárias.

---

## 12. Plano de validação da V1

| Área | Cenários mínimos |
| --- | --- |
| Auth | Login válido/inválido, cadastro, confirmação, recuperação, link expirado, logout, usuário sem sessão, acesso direto a URL privada. |
| i18n | Troca de idioma sem refresh manual, locale padrão do navegador, persistência da escolha, links, 404 e paridade dos JSON. |
| Temas | Cinco temas nas telas principais, persistência após reload e mudança de locale. |
| Responsividade | Celular estreito, tablet e desktop; nenhuma sobreposição do BottomNav, clipping de textos ou overflow horizontal. |
| Finanças | Valores válidos e inválidos, criação/edição/exclusão, agregações, saldo, separadores decimais e limites de períodos. |
| Metas | Valores-alvo válidos, progresso, conclusão e isolamento de dados. |
| Rotina | Conclusão idempotente, virada de dia, dias sem tarefas e streak. |
| Segurança | Usuário anônimo e usuários distintos, RLS, callbacks sem open redirect e segredos ausentes do cliente. |
| WstIA | Dicas com e sem dados, origem identificada, fallback, ausência de afirmações inventadas. |
| Qualidade | Lint, TypeScript, testes e build de produção sem erros bloqueantes. |

Comandos de referência (confirmar scripts e gerenciador de pacotes no repositório):

```bash
npm run lint
npx tsc --noEmit
npm run build
```

Os scripts de testes deverão ser adicionados/conferidos. Sugestão: Vitest para regras de domínio e Playwright para E2E, com ambiente de teste Supabase isolado da base de uso pessoal.

### Definition of Done (por issue)

- [ ] Critérios de aceite atendidos com dados reais ou fixtures identificadas.
- [ ] Validações server-side, autorização e RLS revisadas quando aplicável.
- [ ] Mensagens nos quatro idiomas e tokens de tema respeitados.
- [ ] Loading, erro, sucesso e estado vazio tratados conforme a funcionalidade.
- [ ] Responsividade e acessibilidade básica verificadas.
- [ ] Testes relevantes, lint, TypeScript e build executados sem erros bloqueantes.
- [ ] Migrations, documentação e roadmap atualizados.

---

## 13. Próxima issue para iniciar

### WST-001 — Revisar segurança e integridade da fundação antes das transações

**Prioridade:** P0. **Objetivo:** evitar construir receitas e despesas sobre uma base cuja segurança e comportamento ainda não foram validados.

**Escopo:** revisar policies da `financial_accounts`, autenticação nas Server Actions, sessão, composição do proxy, redirects localizados e callback de confirmação/recuperação por e-mail. Confirmar configuração de cadastro e testar o isolamento com usuários distintos em ambiente de teste.

**Critérios de aceite:**

- [ ] Usuários não conseguem acessar ou alterar patrimônio de outros usuários.
- [ ] Usuário sem sessão não consegue consultar ou modificar dados protegidos.
- [ ] Callback preserva locale, valida tipo OTP e não permite redirect externo ou destino não autorizado.
- [ ] Confirmação de cadastro e recuperação de senha funcionam com os templates reais configurados no Supabase.
- [ ] Rotas inválidas e trocas de idioma não geram issues bloqueantes nos cenários testados.
- [ ] Resultado da revisão documentado; pendências restantes registradas em issues próprias.

Em seguida, executar WST-002 a WST-005 e iniciar WST-006 (`transactions`). Se a revisão confirmar que itens da fundação já estão corretos, fechar as respectivas issues com evidência, sem refatorar por refatorar.

---

## 14. Conclusão

O WstSide já possui identidade visual, estrutura de navegação e internacionalização suficientemente desenvolvidas para avançar aos fluxos de negócio. O patrimônio é a primeira funcionalidade financeira com integração demonstrada no código; os demais pilares ainda precisam se tornar operacionais.

A ordem de desenvolvimento recomendada é **segurança e consistência da base → transações e resumo mensal → metas → rotina → consolidação da dashboard → fechamento da V1 → evolução da WstIA e do módulo físico**.

A prioridade agora é fazer com que o sistema represente corretamente a vida real do usuário. Uma interface atraente com dados confiáveis, métricas explicáveis e funcionalidades completas será uma base mais sólida para a futura integração de inteligência artificial.

> Manutenção deste arquivo: revisar os status a cada issue concluída, acrescentar evidências de teste e registrar mudanças de escopo. A numeração WST-001 a WST-025 é uma proposta de backlog, não uma afirmação de que issues já foram criadas no GitHub. Apenas os itens da seção 7.1 têm issue aberta.
