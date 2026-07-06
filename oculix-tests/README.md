# Teste automatizado no frontend com OculiX

O **OculiX** é uma ferramenta de automação **visual**: ele não usa seletores
de DOM (como Playwright/Selenium), e sim **reconhecimento de imagem
(OpenCV) e OCR** sobre o que está literalmente desenhado na tela. Ou seja,
os scripts abaixo dependem de **screenshots reais** dos elementos da
aplicação Conduit, capturados no **seu** ambiente (mesma resolução/tema em
que o script vai rodar depois) — por isso eles não podem ser gerados nem
executados aqui.

Este diretório já traz a estrutura, a lógica do fluxo e onde cada imagem
precisa ser capturada. Falta só você:

1. Instalar o OculiX (Java 17 recomendado) — ver `oculix.org/getting-started`.
2. Abrir o Conduit no navegador, no estado descrito em cada passo.
3. Tirar o screenshot recortado exatamente do elemento indicado (botão,
   campo, texto) e salvar em `oculix-tests/images/` com o nome indicado no
   comentário `# TODO screenshot:` de cada script.
4. Rodar o script com `python <script>.py` (ou o runner do JVM do OculiX,
   conforme a IDE).

## Por que só 2 scripts, e não a suíte inteira em OculiX?

Automação visual é mais lenta, mais frágil a mudanças de tema/fonte/DPI e
mais cara de manter do que automação por seletor. Por isso, conforme boas
práticas de pirâmide de testes, ela foi aplicada aqui só nos dois cenários
em que faz mais sentido demonstrar a técnica (ver justificativa em
`DECISOES.md`, seção 4):

- **`login_flow.py`** — fluxo de login ponta a ponta, útil como "smoke test"
  visual que também valida que a página *parece* certa (não só que o DOM
  está certo).
- **`favorite_article_flow.py`** — clique no ícone de coração e verificação
  do contador, um caso onde a posição/aparência visual do elemento é
  justamente o que se quer validar.

## Estrutura

```
oculix-tests/
├── README.md                 (este arquivo)
├── images/                   (screenshots que você precisa capturar)
│   ├── login_link.png
│   ├── email_field.png
│   ├── password_field.png
│   ├── sign_in_button.png
│   ├── home_logo.png
│   ├── heart_icon_unfavorited.png
│   └── heart_icon_favorited.png
├── login_flow.py
└── favorite_article_flow.py
```

## Passo a passo para capturar as imagens

| Arquivo | Onde capturar | Estado da tela |
|---|---|---|
| `login_link.png` | link "Sign in" no menu superior | usuário deslogado, em `/` |
| `email_field.png` | campo de e-mail | tela `/login` |
| `password_field.png` | campo de senha | tela `/login` |
| `sign_in_button.png` | botão "Sign in" | tela `/login`, formulário válido |
| `home_logo.png` | logo "conduit" no canto superior esquerdo | qualquer tela, usado como âncora para confirmar navegação |
| `heart_icon_unfavorited.png` | botão de coração com contador, artigo **não** favoritado | `/article/:slug` de um artigo de outro usuário |
| `heart_icon_favorited.png` | mesmo botão, **depois** de favoritado (cor preenchida) | `/article/:slug`, após clicar |

Dica: recorte a imagem só do elemento (não a tela inteira) para o
reconhecimento ser mais preciso e menos sensível a mudanças no resto da
página.
