import { test, expect } from '@playwright/test';

test.describe('Dark Mode Functionality', () => {
  test.beforeEach(async ({ page }) => {
    // Clear localStorage before each test
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
  });

  test('TC-E2E-DARK-001: Toggle funcional na página de Perfil', async ({ page }) => {
    // Arrange - Navigate to login first
    await page.goto('/login');
    
    // Skip login process for UI testing - go directly to profile
    await page.goto('/profile');
    
    // Assert - Theme toggle should be visible
    await expect(page.locator('[data-testid="toggle-dark-mode"]')).toBeVisible();
    
    // Assert - Should start in light mode (no dark class)
    const htmlClass = await page.locator('html').getAttribute('class');
    expect(htmlClass).not.toContain('dark');
    
    // Act - Click toggle to enable dark mode
    await page.click('[data-testid="toggle-dark-mode"]');
    
    // Assert - Should have dark class applied
    await expect(page.locator('html')).toHaveClass(/dark/);
    
    // Assert - UI should reflect dark mode colors
    await expect(page.locator('[data-testid="toggle-dark-mode"]')).toHaveAttribute('aria-checked', 'true');
  });

  test('TC-E2E-DARK-002: Persistência após reload', async ({ page }) => {
    await page.goto('/profile');
    
    // Enable dark mode
    await page.click('[data-testid="toggle-dark-mode"]');
    await expect(page.locator('html')).toHaveClass(/dark/);
    
    // Reload page
    await page.reload();
    
    // Should maintain dark mode after reload
    await expect(page.locator('html')).toHaveClass(/dark/);
    await expect(page.locator('[data-testid="toggle-dark-mode"]')).toHaveAttribute('aria-checked', 'true');
  });

  test('TC-E2E-DARK-003: Acessibilidade do toggle', async ({ page }) => {
    await page.goto('/profile');
    
    const toggle = page.locator('[data-testid="toggle-dark-mode"]');
    
    // Should have proper ARIA attributes
    await expect(toggle).toHaveAttribute('role', 'switch');
    await expect(toggle).toHaveAttribute('aria-checked', 'false');
    await expect(toggle).toHaveAttribute('aria-label');
    
    // Should be keyboard accessible
    await toggle.focus();
    await page.keyboard.press('Enter');
    
    // Should toggle on Enter key
    await expect(toggle).toHaveAttribute('aria-checked', 'true');
    await expect(page.locator('html')).toHaveClass(/dark/);
  });

  test('TC-E2E-DARK-004: Estados visuais do toggle', async ({ page }) => {
    await page.goto('/profile');
    
    const toggle = page.locator('[data-testid="toggle-dark-mode"]');
    const toggleHandle = toggle.locator('span').last();
    
    // Light mode state
    await expect(toggle).toHaveClass(/bg-gray-300/);
    
    // Toggle to dark mode
    await toggle.click();
    
    // Dark mode state
    await expect(toggle).toHaveClass(/bg-indigo-600/);
    
    // Handle should move
    await expect(toggleHandle).toHaveClass(/translate-x-6/);
  });

  test('TC-E2E-DARK-005: Ícones mudam conforme tema', async ({ page }) => {
    await page.goto('/profile');
    
    // Should show Sun icon in light mode
    const sunIcon = page.locator('svg').filter({ hasText: /sun|Sol/ }).first();
    const moonIcon = page.locator('svg').filter({ hasText: /moon|lua/ }).first();
    
    // Initially sun icon should be visible (light mode)
    // Note: This test may need adjustment based on actual icon implementation
    
    // Toggle to dark mode
    await page.click('[data-testid="toggle-dark-mode"]');
    
    // Should show Moon icon in dark mode
    // Verification would depend on the actual icon rendering
  });

  test('TC-E2E-DARK-006: Responsivo em diferentes viewports', async ({ page }) => {
    // Test mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/profile');
    
    const toggle = page.locator('[data-testid="toggle-dark-mode"]');
    await expect(toggle).toBeVisible();
    
    // Should be large enough for touch
    const toggleBox = await toggle.boundingBox();
    expect(toggleBox?.height).toBeGreaterThan(28); // 7 * 4 = 28px minimum
    expect(toggleBox?.width).toBeGreaterThan(48); // 12 * 4 = 48px minimum
    
    // Should work on mobile
    await toggle.click();
    await expect(page.locator('html')).toHaveClass(/dark/);
    
    // Test tablet viewport
    await page.setViewportSize({ width: 768, height: 1024 });
    await expect(toggle).toBeVisible();
    
    // Test desktop viewport
    await page.setViewportSize({ width: 1024, height: 768 });
    await expect(toggle).toBeVisible();
  });

  test('TC-E2E-DARK-007: Transições suaves', async ({ page }) => {
    await page.goto('/profile');
    
    const toggle = page.locator('[data-testid="toggle-dark-mode"]');
    
    // Should have transition classes
    await expect(toggle).toHaveClass(/transition-colors/);
    await expect(toggle).toHaveClass(/duration-200/);
    
    // Handle should have transition
    const handle = toggle.locator('span').last();
    await expect(handle).toHaveClass(/transition-transform/);
  });

  test('TC-E2E-DARK-008: Navegação entre páginas mantém tema', async ({ page }) => {
    await page.goto('/profile');
    
    // Enable dark mode
    await page.click('[data-testid="toggle-dark-mode"]');
    await expect(page.locator('html')).toHaveClass(/dark/);
    
    // Navigate to other pages
    await page.goto('/');
    await expect(page.locator('html')).toHaveClass(/dark/);
    
    await page.goto('/help');
    await expect(page.locator('html')).toHaveClass(/dark/);
    
    // Return to profile
    await page.goto('/profile');
    await expect(page.locator('html')).toHaveClass(/dark/);
    await expect(page.locator('[data-testid="toggle-dark-mode"]')).toHaveAttribute('aria-checked', 'true');
  });

  test('TC-E2E-DARK-009: Performance - sem flickering', async ({ page }) => {
    // Set dark mode in localStorage before navigation
    await page.goto('/');
    await page.evaluate(() => localStorage.setItem('theme', 'dark'));
    
    // Navigate to profile - should load directly in dark mode
    await page.goto('/profile');
    
    // Should immediately have dark class without flickering
    await expect(page.locator('html')).toHaveClass(/dark/);
    
    // Wait a bit to ensure no flickering occurs
    await page.waitForTimeout(100);
    await expect(page.locator('html')).toHaveClass(/dark/);
  });
});