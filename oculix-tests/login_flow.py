"""
Teste automatizado visual (OculiX) — Fluxo de login do Conduit.

Pré-requisito: capturar as imagens indicadas em oculix-tests/README.md e
colocá-las em oculix-tests/images/ com os nomes usados abaixo.

Como rodar (depois de instalar o OculiX):
    python login_flow.py

Documentação de decisões deste caso em DECISOES.md, seção 4.
"""

from oculix import click, type, wait, exists

BASE_URL = "http://localhost:4200"
EMAIL = "usuario_de_teste@example.com"      # TODO: usar um usuário já cadastrado no backend
PASSWORD = "SenhaForte#123"                  # TODO: senha correspondente

IMAGES = "images/"


def abrir_navegador_na_home():
    # OculiX não controla navegador diretamente; assume-se que o Chrome/Firefox
    # já está aberto em BASE_URL antes de rodar o script (ou use um passo de
    # SO/shell prévio para abrir o navegador, conforme o guia de instalação).
    print(f"Certifique-se de que o navegador está aberto em {BASE_URL}")


def testar_login_com_sucesso():
    abrir_navegador_na_home()

    # 1) Confirma que estamos deslogados: link "Sign in" visível
    # TODO screenshot: login_link.png
    wait(IMAGES + "login_link.png", timeout=10)
    click(IMAGES + "login_link.png")

    # 2) Preenche e-mail
    # TODO screenshot: email_field.png
    wait(IMAGES + "email_field.png", timeout=5)
    click(IMAGES + "email_field.png")
    type(IMAGES + "email_field.png", EMAIL)

    # 3) Preenche senha
    # TODO screenshot: password_field.png
    click(IMAGES + "password_field.png")
    type(IMAGES + "password_field.png", PASSWORD)

    # 4) Clica em "Sign in"
    # TODO screenshot: sign_in_button.png
    click(IMAGES + "sign_in_button.png")

    # 5) Validação: o logo "conduit" reaparece na Home (redirecionamento
    #    ocorreu) e o link "Sign in" NÃO deve mais estar visível.
    wait(IMAGES + "home_logo.png", timeout=10)
    assert not exists(IMAGES + "login_link.png"), (
        "FALHA: o link 'Sign in' ainda está visível após o login — "
        "usuário não foi autenticado."
    )
    print("OK: login realizado com sucesso, sessão autenticada confirmada visualmente.")


if __name__ == "__main__":
    testar_login_com_sucesso()
