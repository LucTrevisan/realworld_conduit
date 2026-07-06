import { test, expect } from '@playwright/test';
import { uniqueUser, registerNewUser } from './test-helpers';

/**
 * Cenarios cobertos (ver DECISOES.md, secao 3):
 *  - Criação de artigo com título, descrição, corpo e tags
 *  - Artigo criado aparece no Global Feed
 *  - Edição de um artigo próprio
 *  - Exclusão de um artigo próprio
 */
test.describe('CRUD de artigos', () => {
  test.beforeEach(async ({ page }) => {
    const user = uniqueUser();
    await registerNewUser(page, user);
  });

  test('cria um novo artigo e é redirecionado para a página de detalhes', async ({ page }) => {
    const title = `Artigo de teste ${Date.now()}`;

    await page.getByRole('link', { name: 'New Article' }).click();
    await expect(page).toHaveURL('/editor');

    await page.getByPlaceholder('Article Title').fill(title);
    await page.getByPlaceholder("What's this article about?").fill('Descrição gerada por teste E2E');
    await page.getByPlaceholder('Write your article (in markdown)').fill('Corpo do artigo em **markdown**.');
    await page.getByPlaceholder('Enter tags (separated by spaces)').fill('playwright teste-e2e');

    await page.getByRole('button', { name: 'Publish Article' }).click();

    await expect(page).toHaveURL(/\/article\//);
    await expect(page.getByRole('heading', { name: title })).toBeVisible();
    await expect(page.getByText('playwright')).toBeVisible();
  });

  test('artigo criado aparece no Global Feed da Home', async ({ page }) => {
    const title = `Artigo no feed ${Date.now()}`;
    await page.getByRole('link', { name: 'New Article' }).click();
    await page.getByPlaceholder('Article Title').fill(title);
    await page.getByPlaceholder("What's this article about?").fill('Descrição');
    await page.getByPlaceholder('Write your article (in markdown)').fill('Corpo');
    await page.getByRole('button', { name: 'Publish Article' }).click();
    await expect(page).toHaveURL(/\/article\//);

    await page.getByRole('link', { name: 'Home', exact: true }).click();

    await expect(page.getByText(title)).toBeVisible();
  });

  test('autor consegue editar o próprio artigo', async ({ page }) => {
    const originalTitle = `Artigo editável ${Date.now()}`;
    const editedTitle = `${originalTitle} (editado)`;

    await page.getByRole('link', { name: 'New Article' }).click();
    await page.getByPlaceholder('Article Title').fill(originalTitle);
    await page.getByPlaceholder("What's this article about?").fill('Descrição original');
    await page.getByPlaceholder('Write your article (in markdown)').fill('Corpo original');
    await page.getByRole('button', { name: 'Publish Article' }).click();
    await expect(page).toHaveURL(/\/article\//);

    await page.getByRole('button', { name: /edit/i }).click();
    await expect(page).toHaveURL(/\/editor\//);

    const titleInput = page.getByPlaceholder('Article Title');
    await titleInput.fill(editedTitle);
    await page.getByRole('button', { name: 'Publish Article' }).click();

    await expect(page).toHaveURL(/\/article\//);
    await expect(page.getByRole('heading', { name: editedTitle })).toBeVisible();
  });

  test('autor consegue excluir o próprio artigo', async ({ page }) => {
    const title = `Artigo a excluir ${Date.now()}`;

    await page.getByRole('link', { name: 'New Article' }).click();
    await page.getByPlaceholder('Article Title').fill(title);
    await page.getByPlaceholder("What's this article about?").fill('Descrição');
    await page.getByPlaceholder('Write your article (in markdown)').fill('Corpo');
    await page.getByRole('button', { name: 'Publish Article' }).click();
    await expect(page).toHaveURL(/\/article\//);

    page.once('dialog', dialog => dialog.accept());
    await page.getByRole('button', { name: /delete/i }).click();

    await expect(page).toHaveURL('/');
    await expect(page.getByText(title)).toHaveCount(0);
  });
});
