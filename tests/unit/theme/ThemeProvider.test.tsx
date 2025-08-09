import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { ThemeProvider, useTheme } from '../../../client/src/theme/ThemeProvider';

// Mock Firebase
vi.mock('../../../client/src/services/firebase', () => ({
  auth: { currentUser: null },
  db: {}
}));

vi.mock('firebase/firestore', () => ({
  doc: vi.fn(),
  getDoc: vi.fn(),
  setDoc: vi.fn()
}));

// Mock useAuth hook
vi.mock('../../../client/src/hooks/useAuth', () => ({
  useAuth: vi.fn(() => ({ user: null }))
}));

// Test component that uses the theme
const TestComponent = () => {
  const { theme, toggleTheme, setTheme } = useTheme();
  
  return (
    <div>
      <span data-testid="current-theme">{theme}</span>
      <button data-testid="toggle-theme" onClick={toggleTheme}>
        Toggle
      </button>
      <button data-testid="set-light" onClick={() => setTheme('light')}>
        Set Light
      </button>
      <button data-testid="set-dark" onClick={() => setTheme('dark')}>
        Set Dark
      </button>
    </div>
  );
};

describe('ThemeProvider', () => {
  beforeEach(() => {
    // Clear localStorage and reset DOM
    localStorage.clear();
    document.documentElement.className = '';
    vi.clearAllMocks();
  });

  afterEach(() => {
    localStorage.clear();
    document.documentElement.className = '';
  });

  describe('TC-THEME-001: Inicialização do tema', () => {
    it('deve inicializar com tema light por padrão', () => {
      render(
        <ThemeProvider>
          <TestComponent />
        </ThemeProvider>
      );

      expect(screen.getByTestId('current-theme')).toHaveTextContent('light');
      expect(document.documentElement.classList.contains('dark')).toBe(false);
    });

    it('deve carregar tema do localStorage se disponível', () => {
      localStorage.setItem('theme', 'dark');

      render(
        <ThemeProvider>
          <TestComponent />
        </ThemeProvider>
      );

      expect(screen.getByTestId('current-theme')).toHaveTextContent('dark');
      expect(document.documentElement.classList.contains('dark')).toBe(true);
    });

    it('deve ignorar valores inválidos do localStorage', () => {
      localStorage.setItem('theme', 'invalid-theme');

      render(
        <ThemeProvider>
          <TestComponent />
        </ThemeProvider>
      );

      expect(screen.getByTestId('current-theme')).toHaveTextContent('light');
    });
  });

  describe('TC-THEME-002: Alternância de tema', () => {
    it('deve alternar de light para dark', () => {
      render(
        <ThemeProvider>
          <TestComponent />
        </ThemeProvider>
      );

      expect(screen.getByTestId('current-theme')).toHaveTextContent('light');

      fireEvent.click(screen.getByTestId('toggle-theme'));

      expect(screen.getByTestId('current-theme')).toHaveTextContent('dark');
      expect(document.documentElement.classList.contains('dark')).toBe(true);
    });

    it('deve alternar de dark para light', () => {
      localStorage.setItem('theme', 'dark');

      render(
        <ThemeProvider>
          <TestComponent />
        </ThemeProvider>
      );

      expect(screen.getByTestId('current-theme')).toHaveTextContent('dark');

      fireEvent.click(screen.getByTestId('toggle-theme'));

      expect(screen.getByTestId('current-theme')).toHaveTextContent('light');
      expect(document.documentElement.classList.contains('dark')).toBe(false);
    });
  });

  describe('TC-THEME-003: Definição explícita de tema', () => {
    it('deve definir tema light explicitamente', () => {
      render(
        <ThemeProvider>
          <TestComponent />
        </ThemeProvider>
      );

      fireEvent.click(screen.getByTestId('set-dark'));
      expect(screen.getByTestId('current-theme')).toHaveTextContent('dark');

      fireEvent.click(screen.getByTestId('set-light'));
      expect(screen.getByTestId('current-theme')).toHaveTextContent('light');
      expect(document.documentElement.classList.contains('dark')).toBe(false);
    });

    it('deve definir tema dark explicitamente', () => {
      render(
        <ThemeProvider>
          <TestComponent />
        </ThemeProvider>
      );

      fireEvent.click(screen.getByTestId('set-dark'));

      expect(screen.getByTestId('current-theme')).toHaveTextContent('dark');
      expect(document.documentElement.classList.contains('dark')).toBe(true);
    });
  });

  describe('TC-THEME-004: Persistência localStorage', () => {
    it('deve salvar tema no localStorage quando alterar', () => {
      render(
        <ThemeProvider>
          <TestComponent />
        </ThemeProvider>
      );

      fireEvent.click(screen.getByTestId('set-dark'));

      expect(localStorage.getItem('theme')).toBe('dark');
    });

    it('deve salvar tema light no localStorage', () => {
      localStorage.setItem('theme', 'dark');

      render(
        <ThemeProvider>
          <TestComponent />
        </ThemeProvider>
      );

      fireEvent.click(screen.getByTestId('set-light'));

      expect(localStorage.getItem('theme')).toBe('light');
    });
  });

  describe('TC-THEME-005: Classes DOM', () => {
    it('deve adicionar classe "dark" no tema escuro', () => {
      render(
        <ThemeProvider>
          <TestComponent />
        </ThemeProvider>
      );

      expect(document.documentElement.classList.contains('dark')).toBe(false);

      fireEvent.click(screen.getByTestId('set-dark'));

      expect(document.documentElement.classList.contains('dark')).toBe(true);
    });

    it('deve remover classe "dark" no tema claro', () => {
      localStorage.setItem('theme', 'dark');

      render(
        <ThemeProvider>
          <TestComponent />
        </ThemeProvider>
      );

      expect(document.documentElement.classList.contains('dark')).toBe(true);

      fireEvent.click(screen.getByTestId('set-light'));

      expect(document.documentElement.classList.contains('dark')).toBe(false);
    });
  });

  describe('TC-THEME-006: Hook useTheme fora do Provider', () => {
    it('deve lançar erro se usado fora do ThemeProvider', () => {
      // Suppress console.error for this test
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
      
      expect(() => {
        render(<TestComponent />);
      }).toThrow('useTheme deve ser usado dentro de um ThemeProvider');

      consoleSpy.mockRestore();
    });
  });

  describe('TC-THEME-007: Firestore Integration (Mock)', () => {
    it('deve tentar salvar no Firestore quando usuário autenticado', async () => {
      const mockSetDoc = vi.fn();
      const { setDoc } = await import('firebase/firestore');
      vi.mocked(setDoc).mockImplementation(mockSetDoc);

      const { useAuth } = await import('../../../client/src/hooks/useAuth');
      vi.mocked(useAuth).mockReturnValue({ 
        user: { uid: 'test-uid', email: 'test@test.com' } 
      } as any);

      render(
        <ThemeProvider>
          <TestComponent />
        </ThemeProvider>
      );

      fireEvent.click(screen.getByTestId('set-dark'));

      // Wait for debounce (300ms)
      await waitFor(() => {
        expect(mockSetDoc).toHaveBeenCalled();
      }, { timeout: 500 });
    });
  });
});