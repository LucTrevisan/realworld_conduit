"""
Teste automatizado visual (OculiX) — Favoritar/desfavoritar artigo.

Pré-requisitos:
  1. As imagens indicadas em oculix-tests/README.md capturadas em images/.
  2. Um usuário já logado (rode login_flow.py antes, ou logue manualmente).
  3. O navegador já posicionado na página de um artigo de OUTRO usuário
     (o botão de favoritar só aparece para artigos que não são seus),
     ex.: http://localhost:4200/article/<slug-de-um-artigo-existente>.

Documentação de decisões deste caso em DECISOES.md, seção 4.
"""

from oculix import click, wait, exists

IMAGES = "images/"


def testar_favoritar_e_desfavoritar():
    # 1) Estado inicial esperado: ícone de coração "vazio" (não favoritado)
    # TODO screenshot: heart_icon_unfavorited.png
    wait(IMAGES + "heart_icon_unfavorited.png", timeout=10)

    # 2) Clica para favoritar
    click(IMAGES + "heart_icon_unfavorited.png")

    # 3) Valida visualmente que o ícone mudou para o estado "favoritado"
    #    (cor preenchida) e o contador ao lado incrementou.
    # TODO screenshot: heart_icon_favorited.png
    wait(IMAGES + "heart_icon_favorited.png", timeout=10)
    assert not exists(IMAGES + "heart_icon_unfavorited.png"), (
        "FALHA: o ícone ainda aparece no estado 'não favoritado' após o clique."
    )
    print("OK: artigo favoritado — ícone e contador mudaram visualmente.")

    # 4) Clica novamente para desfavoritar (idempotência do fluxo)
    click(IMAGES + "heart_icon_favorited.png")

    # 5) Valida que voltou ao estado inicial
    wait(IMAGES + "heart_icon_unfavorited.png", timeout=10)
    assert not exists(IMAGES + "heart_icon_favorited.png"), (
        "FALHA: o ícone continua no estado 'favoritado' após o segundo clique."
    )
    print("OK: artigo desfavoritado — estado visual voltou ao original.")


if __name__ == "__main__":
    testar_favoritar_e_desfavoritar()
