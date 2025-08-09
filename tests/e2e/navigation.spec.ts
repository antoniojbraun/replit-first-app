import { test, expect } from '@playwright/test';

test.describe('Navigation & Bottom Tabs', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      if (typeof window !== 'undefined') {
        (window as any).FIREBASE_EMULATOR_SETTINGS = {
          auth: { host: 'localhost', port: 9099 },
          firestore: { host: 'localhost', port: 8080 }
        };
      }
    });
  });

  test('TC-NAV-001: Bottom tabs navegam corretamente', async ({ page }) => {
    // Arrange - Usuário logado
    const testEmail = `nav-${Date.now()}@exemplo.com`;
    await loginTestUser(page, testEmail);

    // Act & Assert - Testar navegação entre tabs
    
    // Tab Home
    await page.getByTestId('tab-home').click();
    await expect(page).toHaveURL('/');
    await expect(page.getByTestId('tab-home')).toHaveClass(/active|selected/);
    
    // Tab Help
    await page.getByTestId('tab-help').click();
    await expect(page).toHaveURL('/help');
    await expect(page.getByTestId('tab-help')).toHaveClass(/active|selected/);
    
    // Tab Profile (protegida)
    await page.getByTestId('tab-profile').click();
    await expect(page).toHaveURL('/profile');
    await expect(page.getByTestId('tab-profile')).toHaveClass(/active|selected/);
  });

  test('TC-NAV-001: Tab profile só aparece quando logado', async ({ page }) => {
    // Arrange - Usuário deslogado
    await page.goto('/');

    // Assert - Tab profile não deve estar visível
    await expect(page.getByTestId('tab-profile')).not.toBeVisible();

    // Act - Fazer login
    const testEmail = `nav-auth-${Date.now()}@exemplo.com`;
    await loginTestUser(page, testEmail);

    // Assert - Tab profile agora deve estar visível
    await expect(page.getByTestId('tab-profile')).toBeVisible();
  });

  test('Bottom tabs responsivos em mobile', async ({ page }) => {
    // Arrange - Simular viewport mobile
    await page.setViewportSize({ width: 375, height: 667 });
    
    const testEmail = `mobile-${Date.now()}@exemplo.com`;
    await loginTestUser(page, testEmail);

    // Assert - Bottom tabs devem estar fixos na parte inferior
    const bottomTabs = page.locator('[data-testid^="tab-"]').first().locator('..');
    
    // Verificar se está na parte inferior da tela
    const boundingBox = await bottomTabs.boundingBox();
    const viewport = page.viewportSize();
    
    expect(boundingBox).toBeTruthy();
    expect(viewport).toBeTruthy();
    
    if (boundingBox && viewport) {
      // Bottom tabs devem estar próximos da parte inferior
      expect(boundingBox.y + boundingBox.height).toBeGreaterThan(viewport.height - 100);
    }

    // Verificar que tabs ainda funcionam em mobile
    await page.getByTestId('tab-help').click();
    await expect(page).toHaveURL('/help');
  });

  // Helper function
  async function loginTestUser(page: import('@playwright/test').Page, email: string) {
    // Criar e logar usuário
    await page.goto('/signup');
    await page.getByTestId('input-email').fill(email);
    await page.getByTestId('input-password').fill('123456');
    await page.getByTestId('button-signup').click();
    await expect(page).toHaveURL('/profile');
  }
});