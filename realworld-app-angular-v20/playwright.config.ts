import { defineConfig, devices } from '@playwright/test';

/**
 * Configuracao do Playwright para os testes E2E do frontend Conduit.
 *
 * Pré-requisitos para rodar localmente (ver DECISOES.md, secao 3):
 *   1. Backend rodando em http://localhost:8080 (./gradlew bootRun, ou docker compose up)
 *   2. Frontend rodando em http://localhost:4200 (npm start), OU deixe o
 *      Playwright subir o dev server automaticamente via `webServer` abaixo.
 *
 * Comandos:
 *   npx playwright install        # baixa os browsers (uma vez)
 *   npx playwright test           # roda toda a suíte, headless
 *   npx playwright test --ui      # modo interativo (recomendado p/ debugar)
 *   npx playwright show-report    # abre o relatório HTML da última execução
 */
export default defineConfig({
  testDir: './e2e',
  timeout: 30_000,
  expect: { timeout: 5_000 },
  fullyParallel: false, // os testes registram usuários reais na API; evitar corrida de dados
  retries: 1,
  reporter: [['html', { open: 'never' }], ['list']],

  use: {
    baseURL: 'http://localhost:4200',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],

  // Descomente para o Playwright subir o `ng serve` automaticamente antes dos testes:
  // webServer: {
  //   command: 'npm start',
  //   url: 'http://localhost:4200',
  //   reuseExistingServer: true,
  //   timeout: 120_000,
  // },
});
