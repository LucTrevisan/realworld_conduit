import { test, expect, Browser } from '@playwright/test';
import { uniqueUser, registerNewUser } from './test-helpers';

/**
 * Cenarios cobertos (ver DECISOES.md, secao 3):
 *  - Usuário B favorita um artigo do usuário A (contador incrementa)
 *  - Usuário B desfavorita o mesmo artigo (contador decrementa)
 *  - Usuário B segue o usuário A a partir da página do artigo
 *  - Usuário B comenta em um artigo do usuário A
 *  - Visitante não autenticado vê convite para login em vez do formulário de comentário
 *
 * Estes testes usam DOIS contextos de navegador isolados (autor e leitor), pois o
 * botão de favoritar/seguir só aparece para usuários diferentes do autor do artigo.
 */
async function createArticleAsNewAuthor(browser: Browser, baseURL: string | undefined) {
  const context = await browser.newContext({ baseURL });
  const page = await context.newPage();
  const author = uniqueUser();
  await registerNewUser(page, author);

  const title = `Artigo social ${Date.now()}`;
  await page.getByRole('link', { name: 'New Article' }).click();
  await page.getByPlaceholder('Article Title').fill(title);
  await page.getByPlaceholder("What's this article about?").fill('Descrição');
  await page.getByPlaceholder('Write your article (in markdown)').fill('Corpo');
  await page.getByRole('button', { name: 'Publish Article' }).click();
  await expect(page).toHaveURL(/\/article\//);
  const slug = new URL(page.url()).pathname.split('/').pop()!;

  return { context, page, author, title, slug };
}

test.describe('Interações sociais (favoritar, seguir, comentar)', () => {
  test('leitor favorita e desfavorita o artigo de outro autor', async ({ browser, baseURL }) => {
    const { context: authorCtx, title, slug } = await createArticleAsNewAuthor(browser, baseURL);

    const readerCtx = await browser.newContext({ baseURL });
    const readerPage = await readerCtx.newPage();
    const reader = uniqueUser();
    await registerNewUser(readerPage, reader);
    await readerPage.goto(`/article/${slug}`);
    await expect(readerPage.getByRole('heading', { name: title })).toBeVisible();

    // O botão de favoritar contém o ícone de coração e o contador de favoritos.
    const heartButton = readerPage.locator('button:has(.ion-heart)');
    await expect(heartButton).toContainText('0');

    await heartButton.click();
    await expect(heartButton).toContainText('1');

    await heartButton.click();
    await expect(heartButton).toContainText('0');

    await authorCtx.close();
    await readerCtx.close();
  });

  test('leitor segue e deixa de seguir o autor a partir da página do artigo', async ({ browser, baseURL }) => {
    const { context: authorCtx, slug } = await createArticleAsNewAuthor(browser, baseURL);

    const readerCtx = await browser.newContext({ baseURL });
    const readerPage = await readerCtx.newPage();
    const reader = uniqueUser();
    await registerNewUser(readerPage, reader);
    await readerPage.goto(`/article/${slug}`);

    const followButton = readerPage.getByRole('button', { name: /^Follow /i });
    await expect(followButton).toBeVisible();
    await followButton.click();

    const unfollowButton = readerPage.getByRole('button', { name: /^Unfollow /i });
    await expect(unfollowButton).toBeVisible();
    await unfollowButton.click();
    await expect(readerPage.getByRole('button', { name: /^Follow /i })).toBeVisible();

    await authorCtx.close();
    await readerCtx.close();
  });

  test('leitor autenticado consegue comentar em um artigo', async ({ browser, baseURL }) => {
    const { context: authorCtx, slug } = await createArticleAsNewAuthor(browser, baseURL);

    const readerCtx = await browser.newContext({ baseURL });
    const readerPage = await readerCtx.newPage();
    const reader = uniqueUser();
    await registerNewUser(readerPage, reader);
    await readerPage.goto(`/article/${slug}`);

    const commentText = `Comentário de teste ${Date.now()}`;
    await readerPage.getByPlaceholder('Write a comment...').fill(commentText);
    await readerPage.getByRole('button', { name: 'Post Comment' }).click();

    await expect(readerPage.getByText(commentText)).toBeVisible();

    await authorCtx.close();
    await readerCtx.close();
  });

  test('visitante não autenticado vê convite de login no lugar do formulário de comentário', async ({ browser, baseURL }) => {
    const { context: authorCtx, slug } = await createArticleAsNewAuthor(browser, baseURL);

    const guestCtx = await browser.newContext({ baseURL });
    const guestPage = await guestCtx.newPage();
    await guestPage.goto(`/article/${slug}`);

    await expect(guestPage.getByPlaceholder('Write a comment...')).toHaveCount(0);
    await expect(guestPage.getByText('to add comments on this article.')).toBeVisible();

    await authorCtx.close();
    await guestCtx.close();
  });
});
