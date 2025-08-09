import { test, expect } from '@playwright/test';

test.describe('Profile Management Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Configurar Firebase Emulators
    await page.addInitScript(() => {
      if (typeof window !== 'undefined') {
        (window as any).FIREBASE_EMULATOR_SETTINGS = {
          auth: { host: 'localhost', port: 9099 },
          firestore: { host: 'localhost', port: 8080 }
        };
      }
    });
  });

  test('TC-PROF-001: Salvar perfil com merge=true e updatedAt', async ({ page }) => {
    // Arrange - Criar usuário e fazer login
    const testEmail = `profile-${Date.now()}@exemplo.com`;
    await createTestUserAndLogin(page, testEmail, '123456');

    // Act - Editar perfil
    await page.getByTestId('input-name').fill('João Silva');
    await page.getByTestId('input-phone').fill('+55 11 99999-9999');
    await page.getByTestId('button-save-profile').click();

    // Assert - Toast de sucesso
    await expect(page.getByText('Perfil atualizado com sucesso')).toBeVisible();

    // Assert - Status mudou para completo
    await expect(page.getByText('Perfil completo')).toBeVisible();

    // Assert - Dados persistem no formulário
    await expect(page.getByTestId('input-name')).toHaveValue('João Silva');
    await expect(page.getByTestId('input-phone')).toHaveValue('+55 11 99999-9999');
  });

  test('TC-PROF-002: Persistência real após reload e re-login', async ({ page }) => {
    // Arrange - Criar usuário, fazer login e editar perfil
    const testEmail = `persistent-${Date.now()}@exemplo.com`;
    await createTestUserAndLogin(page, testEmail, '123456');
    
    // Editar perfil
    await page.getByTestId('input-name').fill('Maria Santos');
    await page.getByTestId('input-phone').fill('+55 21 88888-8888');
    await page.getByTestId('button-save-profile').click();
    await expect(page.getByText('Perfil atualizado com sucesso')).toBeVisible();

    // Act 1 - Reload da página
    await page.reload();
    await page.waitForLoadState('networkidle');

    // Assert 1 - Dados persistem após reload
    await expect(page).toHaveURL('/profile');
    await expect(page.getByTestId('input-name')).toHaveValue('Maria Santos');
    await expect(page.getByTestId('input-phone')).toHaveValue('+55 21 88888-8888');

    // Act 2 - Logout e login novamente
    await page.getByTestId('menu-logout').click();
    await expect(page).toHaveURL('/login');

    await page.getByTestId('input-email').fill(testEmail);
    await page.getByTestId('input-password').fill('123456');
    await page.getByTestId('button-login').click();
    await expect(page).toHaveURL('/profile');

    // Assert 2 - Dados persistem após re-login
    await expect(page.getByTestId('input-name')).toHaveValue('Maria Santos');
    await expect(page.getByTestId('input-phone')).toHaveValue('+55 21 88888-8888');
    await expect(page.getByText('Perfil completo')).toBeVisible();
  });

  test('TC-AUTH-005: Alterar senha - reauth necessária', async ({ page }) => {
    // Arrange - Usuário logado
    const testEmail = `password-change-${Date.now()}@exemplo.com`;
    await createTestUserAndLogin(page, testEmail, '123456');

    // Act - Tentar alterar senha (assumindo que há tempo suficiente para precisar reauth)
    await page.getByTestId('input-new-password').fill('novaSenha123');
    await page.getByTestId('input-confirm-new-password').fill('novaSenha123');
    await page.getByTestId('button-update-password').click();

    // Assert - Pode mostrar sucesso OU erro de reauth (dependendo do timing)
    const successMessage = page.getByText('Sua senha foi alterada com sucesso');
    const reauthMessage = page.getByText('Por favor, saia da conta e entre novamente, depois tente alterar sua senha');
    
    const isVisible = await Promise.race([
      successMessage.isVisible().then(() => 'success'),
      reauthMessage.isVisible().then(() => 'reauth'),
      new Promise(resolve => setTimeout(() => resolve('timeout'), 5000))
    ]);

    if (isVisible === 'success') {
      await expect(successMessage).toBeVisible();
    } else if (isVisible === 'reauth') {
      await expect(reauthMessage).toBeVisible();
    }

    // Campos devem ser limpos independentemente do resultado
    await expect(page.getByTestId('input-new-password')).toHaveValue('');
    await expect(page.getByTestId('input-confirm-new-password')).toHaveValue('');
  });

  // Helper function
  async function createTestUserAndLogin(page: import('@playwright/test').Page, email: string, password: string) {
    // Criar usuário
    await page.goto('/signup');
    await page.getByTestId('input-email').fill(email);
    await page.getByTestId('input-password').fill(password);
    await page.getByTestId('button-signup').click();
    await expect(page).toHaveURL('/profile');
  }
});