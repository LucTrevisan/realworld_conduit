import { Page, expect } from '@playwright/test';

/** Gera dados de usuário únicos por execução, evitando colisão de e-mail/username entre runs. */
export function uniqueUser() {
  const stamp = Date.now().toString(36) + Math.floor(Math.random() * 1000);
  return {
    username: `qa_${stamp}`,
    email: `qa_${stamp}@example.com`,
    password: 'SenhaForte#123',
  };
}

/** Registra um novo usuário via UI e deixa a sessão autenticada no final. */
export async function registerNewUser(page: Page, user: ReturnType<typeof uniqueUser>) {
  await page.goto('/register');
  await page.locator('#username').fill(user.username);
  await page.locator('#email').fill(user.email);
  await page.locator('#password').fill(user.password);
  await page.locator('#passwordConfirmation').fill(user.password);
  await page.getByRole('button', { name: /sign up/i }).click();
  await expect(page).toHaveURL('/');
  await expect(page.getByText(user.username)).toBeVisible();
}

/** Faz login via UI com um usuário já existente. */
export async function login(page: Page, email: string, password: string) {
  await page.goto('/login');
  await page.locator('#email').fill(email);
  await page.locator('#password').fill(password);
  await page.getByRole('button', { name: /^sign in$/i }).click();
}
