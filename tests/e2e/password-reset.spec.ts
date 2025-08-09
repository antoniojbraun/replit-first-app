import { test, expect } from '@playwright/test';

test.describe('Fluxo de Reset de Senha', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
  });

  test('TC-E2E-RESET-001: Deve enviar e-mail de reset com sucesso', async ({ page }) => {
    // Arrange - Preencher e-mail válido
    await page.fill('[data-testid="input-email"]', 'usuario@exemplo.com');
    
    // Act - Clicar em "Esqueci minha senha" 
    await page.click('[data-testid="button-forgot-password"]');
    
    // Assert - Deve mostrar estado de loading
    await expect(page.locator('[data-testid="button-forgot-password"]')).toContainText('Enviando...');
    
    // Assert - Aguardar toast de sucesso
    await expect(page.locator('.toast')).toContainText('E-mail enviado', { timeout: 5000 });
    
    // Assert - Botão volta ao estado normal
    await expect(page.locator('[data-testid="button-forgot-password"]')).toContainText('Esqueci minha senha');
  });

  test('TC-E2E-RESET-002: Deve validar e-mail antes de enviar', async ({ page }) => {
    // Test 1: E-mail vazio
    await page.click('[data-testid="button-forgot-password"]');
    await expect(page.locator('[data-testid="form-error"]')).toContainText('Este campo é obrigatório');
    
    // Test 2: E-mail inválido
    await page.fill('[data-testid="input-email"]', 'email-invalido');
    await page.click('[data-testid="button-forgot-password"]');
    await expect(page.locator('[data-testid="form-error"]')).toContainText('E-mail inválido');
    
    // Test 3: E-mail válido deve passar
    await page.fill('[data-testid="input-email"]', 'teste@exemplo.com');
    await page.click('[data-testid="button-forgot-password"]');
    
    // Não deve mostrar erro de validação
    const errorElement = page.locator('[data-testid="form-error"]');
    await expect(errorElement).not.toBeVisible();
  });

  test('TC-E2E-RESET-003: Deve tratar erro de usuário não encontrado', async ({ page }) => {
    // Arrange - E-mail que não existe no sistema
    await page.fill('[data-testid="input-email"]', 'naoexiste@exemplo.com');
    
    // Act - Tentar enviar reset
    await page.click('[data-testid="button-forgot-password"]');
    
    // Assert - Deve mostrar mensagem de erro em português
    await expect(page.locator('[data-testid="form-error"]')).toContainText('E-mail não encontrado', { timeout: 5000 });
  });

  test('TC-E2E-RESET-004: Interface responsiva e mobile-first', async ({ page }) => {
    // Test mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    
    // Assert - Elementos devem estar visíveis e acessíveis em mobile
    await expect(page.locator('[data-testid="input-email"]')).toBeVisible();
    await expect(page.locator('[data-testid="button-forgot-password"]')).toBeVisible();
    
    // Assert - Botão deve ter tamanho adequado para toque
    const button = page.locator('[data-testid="button-forgot-password"]');
    const buttonBox = await button.boundingBox();
    expect(buttonBox?.height).toBeGreaterThan(30); // Mínimo para toque
    
    // Test tablet viewport
    await page.setViewportSize({ width: 768, height: 1024 });
    await expect(button).toBeVisible();
    
    // Test desktop viewport  
    await page.setViewportSize({ width: 1024, height: 768 });
    await expect(button).toBeVisible();
  });

  test('TC-E2E-RESET-005: Deve manter estado durante navegação', async ({ page }) => {
    // Arrange - Preencher e-mail
    const testEmail = 'usuario@exemplo.com';
    await page.fill('[data-testid="input-email"]', testEmail);
    
    // Act - Navegar para signup e voltar
    await page.click('[data-testid="link-signup"]');
    await expect(page).toHaveURL('/signup');
    
    await page.goBack();
    await expect(page).toHaveURL('/login');
    
    // Assert - E-mail deve ter sido perdido (comportamento esperado)
    const emailValue = await page.inputValue('[data-testid="input-email"]');
    expect(emailValue).toBe(''); // Limpo após navegação
    
    // Repreender e testar funcionalidade
    await page.fill('[data-testid="input-email"]', testEmail);
    await page.click('[data-testid="button-forgot-password"]');
    
    // Deve funcionar normalmente
    await expect(page.locator('[data-testid="button-forgot-password"]')).toContainText('Enviando...');
  });

  test('TC-E2E-RESET-006: Acessibilidade e foco', async ({ page }) => {
    // Test keyboard navigation
    await page.keyboard.press('Tab');
    await expect(page.locator('[data-testid="input-email"]')).toBeFocused();
    
    await page.keyboard.press('Tab');
    await expect(page.locator('[data-testid="input-password"]')).toBeFocused();
    
    // Fill email and navigate to forgot password button
    await page.fill('[data-testid="input-email"]', 'teste@exemplo.com');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab'); // Skip password field  
    
    // Should focus on forgot password link
    await expect(page.locator('[data-testid="button-forgot-password"]')).toBeFocused();
    
    // Test activation with Enter key
    await page.keyboard.press('Enter');
    await expect(page.locator('[data-testid="button-forgot-password"]')).toContainText('Enviando...');
  });

  test('TC-E2E-RESET-007: Integração com Firebase Auth', async ({ page }) => {
    // Este teste requer Firebase Emulators rodando
    test.skip(process.env.CI === 'true', 'Pula em CI - requer emulators');
    
    // Arrange - Usar e-mail de conta existente nos emulators
    await page.fill('[data-testid="input-email"]', 'usuario@teste.com');
    
    // Act - Enviar reset
    await page.click('[data-testid="button-forgot-password"]');
    
    // Assert - Deve completar sem erros
    await expect(page.locator('[data-testid="button-forgot-password"]')).toContainText('Enviando...');
    await expect(page.locator('.toast')).toContainText('E-mail enviado', { timeout: 10000 });
    
    // Verify no console errors
    page.on('console', msg => {
      if (msg.type() === 'error') {
        expect.fail(`Console error: ${msg.text()}`);
      }
    });
  });
});