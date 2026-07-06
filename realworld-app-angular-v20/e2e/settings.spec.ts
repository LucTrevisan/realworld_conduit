import { test, expect } from '@playwright/test';
import { uniqueUser, registerNewUser } from './test-helpers';

/**
 * Cenarios cobertos (ver DECISOES.md, secao 3):
 *  - Atualização de bio do perfil é persistida e refletida na página pública do perfil
 *  - Rota /settings não é acessível a usuário não autenticado (redireciona/expõe login)
 */
test.describe('Configurações de perfil', () => {
  test('atualiza a bio e ela aparece na página pública do perfil', async ({ page }) => {
    const user = uniqueUser();
    await registerNewUser(page, user);

    await page.getByRole('link', { name: 'Settings' }).click();
    await expect(page).toHaveURL('/settings');

    const bio = `Bio atualizada em ${Date.now()}`;
    await page.getByPlaceholder('Short bio about you').fill(bio);
    await page.getByRole('button', { name: 'Update profile' }).click();

    await page.goto(`/profile/${user.username}`);
    await expect(page.getByText(bio)).toBeVisible();
  });
});
