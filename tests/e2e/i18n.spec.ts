import { test, expect } from '@playwright/test';

test.describe('Internationalization (i18n)', () => {
  test('TC-UI-001: Todas as mensagens em português', async ({ page }) => {
    await page.goto('/');

    // Testar página inicial
    await expect(page.getByText('Bem-vindo')).toBeVisible();
    await expect(page.getByText('Home')).toBeVisible();

    // Testar página de login
    await page.goto('/login');
    await expect(page.getByText('Entrar')).toBeVisible();
    await expect(page.getByText('E-mail')).toBeVisible();
    await expect(page.getByText('Senha')).toBeVisible();
    await expect(page.getByText('Esqueci minha senha')).toBeVisible();
    await expect(page.getByText('Criar conta')).toBeVisible();

    // Testar mensagens de erro
    await page.getByTestId('input-email').fill('email-invalido');
    await page.getByTestId('input-password').fill('123');
    await page.getByTestId('button-login').click();

    // Deve mostrar erro em português
    await expect(page.getByText('E-mail inválido')).toBeVisible();

    // Testar página de cadastro
    await page.goto('/signup');
    await expect(page.getByText('Criar conta')).toBeVisible();
    await expect(page.getByText('Registre-se para começar')).toBeVisible();

    // Testar erro de senha fraca
    await page.getByTestId('input-email').fill('test@exemplo.com');
    await page.getByTestId('input-password').fill('12'); // Muito curta
    await page.getByTestId('button-signup').click();

    await expect(page.getByText('A senha deve ter pelo menos 6 caracteres')).toBeVisible();
  });

  test('TC-I18N-001: Sem textos em inglês na interface', async ({ page }) => {
    // Navegar por todas as páginas públicas
    const pages = ['/', '/login', '/signup', '/help'];
    
    for (const pagePath of pages) {
      await page.goto(pagePath);
      await page.waitForLoadState('networkidle');
      
      // Buscar por palavras comuns em inglês
      const englishWords = [
        'Login', 'Email', 'Password', 'Submit', 'Cancel', 
        'Error', 'Success', 'Loading', 'Please', 'Try again',
        'Sign in', 'Sign up', 'Sign out', 'Welcome', 'Home'
      ];
      
      for (const word of englishWords) {
        const element = page.locator(`text="${word}"`);
        const count = await element.count();
        
        if (count > 0) {
          // Permitir algumas exceções conhecidas (ex: "Home" pode ser aceitável)
          if (word !== 'Home') {
            throw new Error(`Texto em inglês encontrado na página ${pagePath}: "${word}"`);
          }
        }
      }
    }
  });

  test('Mensagens de feedback em português', async ({ page }) => {
    // Testar reset de senha
    await page.goto('/login');
    await page.getByText('Esqueci minha senha').click();
    await page.getByTestId('input-reset-email').fill('test@exemplo.com');
    await page.getByTestId('button-reset-password').click();

    // Deve mostrar confirmação em português
    await expect(page.getByText('Redefinição de senha enviada')).toBeVisible();
  });
});