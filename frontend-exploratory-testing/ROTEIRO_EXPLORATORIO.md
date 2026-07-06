# Roteiro de Teste Exploratório Manual — Frontend Conduit

Este documento registra o planejamento do teste exploratório manual do
frontend (`realworld-app-angular-v20`), seguindo a abordagem de **Session-Based
Test Management (SBTM)** de Jonathan e James Bach, combinada com os **tours**
de exploração de software de James Whittaker (*Exploratory Software Testing*).

> Diferente do teste automatizado (JUnit/Playwright), aqui não há scripts —
> cada sessão é uma investigação orientada por uma missão (*charter*),
> time-boxed, na qual o testador registra o que encontrou. O objetivo é achar
> problemas que os testes roteirizados não cobrem: usabilidade, estados
> inconsistentes de UI, combinações inesperadas de ações.

## Como usar este documento

Cada sessão tem: **Charter** (missão), **Área/Tour**, **Duração**, **Setup**,
**Notas de exploração** e **Bugs/observações**. Ao rodar de verdade,
preencha as colunas "Notas" e "Bugs" — o restante já está definido como
plano.

---

## Sessão 1 — Tour de Paisagem / Landmark Tour (visão geral)

- **Charter:** Percorrer todas as rotas principais da aplicação
  (`/`, `/login`, `/register`, `/article/:slug`, `/editor`, `/editor/:slug`,
  `/settings`, `/profile/:username`) sem executar nenhuma ação além de
  navegar, catalogando o que existe em cada tela.
- **Duração:** 30 min
- **Setup:** aplicação rodando limpa (sem login), `docker compose up` ou
  `ng serve` + backend local.
- **O que observar:** título da página/aba, elementos visíveis com/sem
  sessão, comportamento ao acessar rotas protegidas (`/settings`,
  `/editor`) sem estar logado, comportamento de `/article/:slug` e
  `/profile/:username` com slug/username inexistente.
- **Notas de exploração:** _(preencher durante a sessão)_
- **Bugs/observações:** _(preencher durante a sessão)_

## Sessão 2 — Tour do Dinheiro / Money Tour (funcionalidades que geram valor)

- **Charter:** Executar o fluxo de maior valor de negócio do produto:
  cadastro → login → criação de artigo → visualização → edição → exclusão,
  como um usuário faria de ponta a ponta, sem seguir um script fixo — testar
  variações (ex.: criar artigo sem tags, com tags repetidas, com tags com
  espaço/acentuação).
- **Duração:** 45 min
- **Setup:** ambiente limpo.
- **O que observar:** feedback visual em cada etapa (loading, sucesso,
  erro), se o artigo criado aparece corretamente no feed e na página de
  perfil do autor, se a paginação do feed se comporta bem com poucos/muitos
  artigos.
- **Notas de exploração:** _(preencher)_
- **Bugs/observações:** _(preencher)_

## Sessão 3 — Tour do Detetive / Bug Hunting Tour (entradas inválidas e limites)

- **Charter:** Atacar deliberadamente os formulários (login, registro,
  editor de artigo, comentário, settings) com entradas inválidas ou no
  limite: e-mail malformado, senha muito curta/muito longa, título de
  artigo vazio ou gigante (>200 caracteres), corpo com apenas espaços,
  comentário vazio, upload de arquivo não-imagem no avatar de settings,
  caracteres especiais/HTML/script em campos de texto (checagem básica de
  XSS refletido no client).
- **Duração:** 45 min
- **Setup:** usuário autenticado + um artigo próprio já criado.
- **O que observar:** mensagens de validação, se o botão de submit reflete
  corretamente o estado inválido, se o backend rejeita adequadamente e a UI
  trata o erro (não trava, não mostra tela em branco), se algum campo
  permite injetar HTML/script que é renderizado sem escapar.
- **Notas de exploração:** _(preencher)_
- **Bugs/observações:** _(preencher)_

## Sessão 4 — Tour do Sabotador / Saboteur Tour (fluxos fora de ordem)

- **Charter:** Tentar quebrar a aplicação fazendo as coisas "fora de
  ordem" ou de forma inesperada: voltar (botão *back* do navegador) no meio
  de um cadastro; abrir `/editor/:slug` de um artigo de **outro** usuário
  digitando a URL manualmente; deslogar em uma aba enquanto outra aba está
  no editor e tentar publicar; dar duplo-clique rápido no botão "Publish
  Article"/"Post Comment"; atualizar (F5) a página no meio do preenchimento
  de um formulário.
- **Duração:** 40 min
- **Setup:** dois usuários cadastrados, dois artigos.
- **O que observar:** se ações não-autorizadas são bloqueadas
  (não só escondidas na UI, mas realmente recusadas), se cliques duplos
  geram artigos/comentários duplicados, se o estado da sessão sobrevive a
  F5.
- **Notas de exploração:** _(preencher)_
- **Bugs/observações:** _(preencher)_

## Sessão 5 — Tour do Supermodelo / Supermodel Tour (UI e responsividade)

- **Charter:** Avaliar a interface do ponto de vista visual/UX em
  diferentes tamanhos de tela (mobile ~375px, tablet ~768px, desktop
  ~1440px) e estados de carregamento/erro (rede lenta, erro 500 simulado).
- **Duração:** 30 min
- **Setup:** DevTools do navegador em modo responsivo; throttling de rede.
- **O que observar:** menu de navegação em mobile (existe um menu
  hambúrguer? os links de "Sign in/Sign up" cabem?), overflow de texto em
  títulos longos de artigo, estado de "loading" (spinner) em conexões
  lentas, tela de erro quando a API está fora do ar.
- **Notas de exploração:** _(preencher)_
- **Bugs/observações:** _(preencher)_

## Sessão 6 — Tour Obsessivo-Compulsivo (consistência de dados)

- **Charter:** Verificar consistência de contadores e estados entre telas:
  favoritar um artigo na Home e conferir se o contador bate na página de
  detalhes; seguir um autor na página do artigo e conferir se reflete na
  página de perfil dele; editar a bio em Settings e conferir se aparece
  imediatamente no perfil público, sem precisar de F5.
- **Duração:** 30 min
- **Setup:** dois usuários, um artigo publicado.
- **O que observar:** qualquer contador ou estado que fique
  "dessincronizado" entre componentes/telas.
- **Notas de exploração:** _(preencher)_
- **Bugs/observações:** _(preencher)_

---

## Critério de cobertura da exploração

As seis sessões foram desenhadas para, juntas, cobrir:

- **Todas as rotas** da aplicação (Sessão 1);
- **O fluxo principal (happy path) completo** de ponta a ponta (Sessão 2);
- **Entradas inválidas / valores-limite** em todos os formulários (Sessão 3)
  — complementando, de forma exploratória, a mesma lógica de *partição de
  equivalência* usada nos testes automatizados de backend;
- **Fluxos fora de ordem / condições de corrida na UI** (Sessão 4);
- **Aspectos visuais e responsividade** (Sessão 5);
- **Consistência de estado entre componentes/telas** (Sessão 6).

## Registro de bugs encontrados

| # | Sessão | Severidade | Descrição | Passos para reproduzir | Status |
|---|--------|-----------|-----------|--------------------------|--------|
| _(preencher durante a execução real das sessões)_ | | | | | |
