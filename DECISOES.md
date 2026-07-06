# DECISOES.md — Decisões de Teste

Este documento resume as decisões tomadas na evolução do conjunto de testes do app **Conduit**, nas quatro frentes pedidas

## 1. Backend — Teste unitário com JUnit

**O que foi testado:** `JWTAuthenticationFilter`, classe que decide se uma requisição é autenticada com base no header `Authorization`. Foi escolhida por concentrar a lógica de decisão (`if`/`filter`) que ainda não tinha teste unitário próprio no projeto.

**Critérios usados:**
- **Estrutural (cobertura de decisão/branch):** um teste para cada caminho  possível do `if` — header ausente, header sem o prefixo `"Token "`, header válido, e token inválido (exceção).
- **Funcional (partição de equivalência + valor-limite):** incluído também o caso de header vazio (`""`), como fronteira entre "ausente" e "presente".


## 2. Frontend — Teste exploratório manual

**Abordagem:** sessões de teste exploratório (SBTM), cada uma guiada por uma missão simples (*tour*) em vez de um script fixo.


**Por quê:** o teste automatizado (itens 1, 3 e 4) só verifica o que já se sabe que precisa funcionar. O exploratório serve para achar problemas que ninguém previu.


## 3. Frontend — Teste automatizado com Playwright

**O que foi testado:** os fluxos de maior uso da aplicação, cobrindo tanto o caminho feliz quanto validações de formulário.

**Critério:** caminhos críticos de uso + casos de borda simples nos
formulários (ex.: e-mail inválido, campos vazios).


## 4. Frontend — Teste automatizado com OculiX

**O que foi testado:** login e favoritar artigo — os dois casos em que faz mais sentido validar a aparência visual da tela (e não só o HTML por trás), já que o OculiX reconhece elementos por imagem, não por seletor de DOM.



