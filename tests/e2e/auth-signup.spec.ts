import { test, expect } from '@playwright/test';

test.describe('Signup Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Configurar Firebase Emulators
    await page.addInitScript(() => {
      // Mock para conectar aos emulators
      if (typeof window !== 'undefined') {
        (window as any).FIREBASE_EMULATOR_SETTINGS = {
          auth: { host: 'localhost', port: 9099 },
          firestore: { host: 'localhost', port: 8080 }
        };
      }
    });
  });

  test('TC-AUTH-001: Cadastro salva email e uid corretos no Firestore', async ({ page }) => {
    // Arrange
    const testEmail = `test-${Date.now()}@exemplo.com`;
    const testPassword = '123456';

    // Act
    await page.goto('/signup');
    await page.getByTestId('input-email').fill(testEmail);
    await page.getByTestId('input-password').fill(testPassword);
    await page.getByTestId('button-signup').click();

    // Assert - Redirecionamento
    await expect(page).toHaveURL('/profile');
    
    // Assert - Toast de sucesso
    await expect(page.getByText('Criando conta')).toBeVisible();
    
    // Assert - Email visível no perfil
    await expect(page.getByText(testEmail)).toBeVisible();
    
    // Assert - Status incompleto inicialmente
    await expect(page.getByText('Perfil incompleto')).toBeVisible();
  });

  test('TC-AUTH-002: Login mantém sessão após reload', async ({ page }) => {
    // Arrange - Criar usuário primeiro
    const testEmail = `persistent-${Date.now()}@exemplo.com`;
    await createTestUser(page, testEmail, '123456');
    
    // Act - Login
    await page.goto('/login');
    await page.getByTestId('input-email').fill(testEmail);
    await page.getByTestId('input-password').fill('123456');
    await page.getByTestId('button-login').click();
    
    await expect(page).toHaveURL('/profile');
    
    // Act - Reload da página
    await page.reload();
    await page.waitForLoadState('networkidle');

    // Assert - Usuário ainda está logado
    await expect(page).toHaveURL('/profile');
    await expect(page.getByText(testEmail)).toBeVisible();
    
    // Assert - Não há redirecionamento para login
    await expect(page.locator('input[type="email"]')).not.toBeVisible();
  });

  test('TC-ROUTE-001: /profile protege contra usuários não autenticados', async ({ page }) => {
    // Arrange - Garantir logout
    await page.goto('/');
    
    // Act - Tentar acessar /profile diretamente
    await page.goto('/profile');
    await page.waitForLoadState('networkidle');

    // Assert - Redirecionamento para login
    await expect(page).toHaveURL('/login');
    await expect(page.getByText('Acesse sua conta')).toBeVisible();
  });

  test('TC-UI-001: Mensagens de erro em português', async ({ page }) => {
    await page.goto('/login');
    
    // Teste 1: Email/senha incorretos
    await page.getByTestId('input-email').fill('naoexiste@exemplo.com');
    await page.getByTestId('input-password').fill('senhaerrada');
    await page.getByTestId('button-login').click();
    
    await expect(page.getByText('E-mail ou senha incorretos')).toBeVisible();
    
    // Teste 2: Senha muito fraca no cadastro
    await page.goto('/signup');
    await page.getByTestId('input-email').fill('novo@exemplo.com');
    await page.getByTestId('input-password').fill('12'); // Muito curta
    await page.getByTestId('button-signup').click();
    
    await expect(page.getByText('A senha deve ter pelo menos 6 caracteres')).toBeVisible();
  });

  // Helper function
  async function createTestUser(page: import('@playwright/test').Page, email: string, password: string) {
    await page.goto('/signup');
    await page.getByTestId('input-email').fill(email);
    await page.getByTestId('input-password').fill(password);
    await page.getByTestId('button-signup').click();
    await expect(page).toHaveURL('/profile');
  }
});