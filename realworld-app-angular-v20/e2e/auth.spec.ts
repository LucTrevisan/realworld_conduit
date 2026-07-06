import { test, expect } from '@playwright/test';
import { uniqueUser, registerNewUser, login } from './test-helpers';

/**
 * Cenarios cobertos (ver DECISOES.md, secao 3):
 *  - Cadastro de novo usuario com sucesso
 *  - Login com credenciais validas
 *  - Login com credenciais invalidas (mensagem de erro)
 *  - Validacao de formulario: botao "Sign in" desabilitado com campos vazios/invalidos
 *  - Logout
 */
test.describe('Autenticação', () => {
  test('cadastro de novo usuário navega para a Home autenticado', async ({ page }) => {
    const user = uniqueUser();
    await registerNewUser(page, user);

    // Header deve exibir links exclusivos de usuário autenticado
    await expect(page.getByRole('link', { name: 'New Article' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Settings' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Sign out' })).toBeVisible();
  });

  test('login com credenciais válidas autentica o usuário', async ({ page }) => {
    const user = uniqueUser();
    await registerNewUser(page, user);
    await page.getByRole('button', { name: 'Sign out' }).click();
    await expect(page.getByRole('link', { name: 'Sign in' })).toBeVisible();

    await login(page, user.email, user.password);

    await expect(page).toHaveURL('/');
    await expect(page.getByText(user.username)).toBeVisible();
  });

  test('login com credenciais inválidas exibe mensagem de erro e mantém usuário deslogado', async ({ page }) => {
    await login(page, 'usuario-que-nao-existe@example.com', 'senhaErrada123');

    await expect(page.getByRole('alert')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Sign in' })).toBeVisible();
  });

  test('botão "Sign in" fica desabilitado enquanto o formulário é inválido', async ({ page }) => {
    await page.goto('/login');
    const submitButton = page.getByRole('button', { name: /^sign in$/i });

    // Caso de fronteira funcional: formulário vazio -> botão desabilitado
    await expect(submitButton).toBeDisabled();

    // E-mail com formato inválido (partição de equivalência: e-mail malformado)
    await page.locator('#email').fill('nao-e-um-email');
    await page.locator('#password').fill('123');
    await page.locator('#email').blur();
    await expect(page.getByText('Please provide a valid email.')).toBeVisible();
    await expect(submitButton).toBeDisabled();

    // E-mail válido + senha preenchida -> botão habilitado
    await page.locator('#email').fill('valido@example.com');
    await expect(submitButton).toBeEnabled();
  });

  test('logout retorna aos links de visitante não autenticado', async ({ page }) => {
    const user = uniqueUser();
    await registerNewUser(page, user);

    await page.getByRole('button', { name: 'Sign out' }).click();

    await expect(page.getByRole('link', { name: 'Sign in' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Sign up' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'New Article' })).toHaveCount(0);
  });
});
