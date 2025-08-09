import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';

// Mock Firebase functions primeiro para evitar hoisting issues
vi.mock('firebase/firestore', () => ({
  doc: vi.fn(),
  getDoc: vi.fn(),
  setDoc: vi.fn()
}));

// Mock Firebase services
vi.mock('../../../client/src/services/firebase', () => ({
  auth: { currentUser: null },
  db: {}
}));

// Mock useAuth hook
vi.mock('../../../client/src/hooks/useAuth', () => ({
  useAuth: vi.fn(() => ({ user: null }))
}));

import { ThemeProvider, useTheme } from '../../../client/src/theme/ThemeProvider';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { useAuth } from '../../../client/src/hooks/useAuth';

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
    (document.documentElement.classList as any).classes = new Set();
    vi.clearAllMocks();
    vi.useFakeTimers();
    
    // Reset mocks
    vi.mocked(setDoc).mockClear();
    vi.mocked(getDoc).mockClear();
    vi.mocked(doc).mockClear();
    vi.mocked(useAuth).mockReturnValue({ user: null } as any);
  });

  afterEach(() => {
    localStorage.clear();
    (document.documentElement.classList as any).classes = new Set();
    vi.useRealTimers();
  });

  describe('A1-A3: Inicialização e localStorage', () => {
    it('A1: Carrega tema do localStorage - dark', () => {
      localStorage.setItem('theme', 'dark');

      render(
        <ThemeProvider>
          <TestComponent />
        </ThemeProvider>
      );

      expect(screen.getByTestId('current-theme')).toHaveTextContent('dark');
      expect((document.documentElement.classList as any).contains('dark')).toBe(true);
    });

    it('A2: Fallback para light quando não há valor no localStorage', () => {
      // localStorage vazio
      render(
        <ThemeProvider>
          <TestComponent />
        </ThemeProvider>
      );

      expect(screen.getByTestId('current-theme')).toHaveTextContent('light');
      expect((document.documentElement.classList as any).contains('dark')).toBe(false);
    });

    it('A7: Robustez - ignora valores inválidos do localStorage', () => {
      localStorage.setItem('theme', 'system');

      render(
        <ThemeProvider>
          <TestComponent />
        </ThemeProvider>
      );

      expect(screen.getByTestId('current-theme')).toHaveTextContent('light');
      expect((document.documentElement.classList as any).contains('dark')).toBe(false);
    });
  });

  describe('A3: Toggle troca tema e classe', () => {
    it('deve alternar de light para dark e aplicar classe', () => {
      render(
        <ThemeProvider>
          <TestComponent />
        </ThemeProvider>
      );

      expect(screen.getByTestId('current-theme')).toHaveTextContent('light');
      expect((document.documentElement.classList as any).contains('dark')).toBe(false);

      fireEvent.click(screen.getByTestId('toggle-theme'));

      expect(screen.getByTestId('current-theme')).toHaveTextContent('dark');
      expect((document.documentElement.classList as any).contains('dark')).toBe(true);
    });

    it('deve alternar de dark para light e remover classe', () => {
      localStorage.setItem('theme', 'dark');

      render(
        <ThemeProvider>
          <TestComponent />
        </ThemeProvider>
      );

      expect(screen.getByTestId('current-theme')).toHaveTextContent('dark');
      expect((document.documentElement.classList as any).contains('dark')).toBe(true);

      fireEvent.click(screen.getByTestId('toggle-theme'));

      expect(screen.getByTestId('current-theme')).toHaveTextContent('light');
      expect((document.documentElement.classList as any).contains('dark')).toBe(false);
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

  describe('A4: Salva no localStorage', () => {
    it('deve salvar tema no localStorage após toggle', () => {
      render(
        <ThemeProvider>
          <TestComponent />
        </ThemeProvider>
      );

      // Inicia light
      expect(localStorage.getItem('theme')).toBe('light');

      fireEvent.click(screen.getByTestId('toggle-theme'));

      // Após toggle deve salvar dark
      expect(localStorage.getItem('theme')).toBe('dark');
    });

    it('deve salvar tema explicitamente definido', () => {
      render(
        <ThemeProvider>
          <TestComponent />
        </ThemeProvider>
      );

      fireEvent.click(screen.getByTestId('set-dark'));
      expect(localStorage.getItem('theme')).toBe('dark');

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

  describe('A5: Lê preferências do Firestore quando logado', () => {
    it('deve carregar tema dark do Firestore quando usuário logado', async () => {
      // Mock usuário autenticado
      vi.mocked(useAuth).mockReturnValue({ user: { uid: 'u1', email: 'test@test.com' } } as any);
      
      // Mock getDoc retornando tema dark
      vi.mocked(getDoc).mockResolvedValue({
        exists: () => true,
        data: () => ({ theme: 'dark' })
      });

      render(
        <ThemeProvider>
          <TestComponent />
        </ThemeProvider>
      );

      // Aguardar carregamento assíncrono com timeout menor
      await waitFor(() => {
        expect(screen.getByTestId('current-theme')).toHaveTextContent('dark');
      }, { timeout: 1000 });
      
      expect((document.documentElement.classList as any).contains('dark')).toBe(true);
    }, 10000);

    it('A8: deve ignorar valores inválidos do servidor', async () => {
      vi.mocked(useAuth).mockReturnValue({ user: { uid: 'u1', email: 'test@test.com' } } as any);
      
      // Valor inválido do servidor
      vi.mocked(getDoc).mockResolvedValue({
        exists: () => true,
        data: () => ({ theme: 'system' })
      });

      localStorage.setItem('theme', 'light');

      render(
        <ThemeProvider>
          <TestComponent />
        </ThemeProvider>
      );

      // Deve manter o tema atual (light) mesmo com valor inválido do servidor
      await waitFor(() => {
        expect(screen.getByTestId('current-theme')).toHaveTextContent('light');
      }, { timeout: 1000 });
    }, 10000);
  });

  describe('A6: Grava preferências no Firestore com debounce', () => {
    it('deve gravar no Firestore após debounce quando usuário logado', async () => {
      vi.mocked(useAuth).mockReturnValue({ user: { uid: 'u1', email: 'test@test.com' } } as any);

      render(
        <ThemeProvider>
          <TestComponent />
        </ThemeProvider>
      );

      // Alterar tema
      fireEvent.click(screen.getByTestId('set-dark'));

      // Antes do debounce - não deve ter chamado ainda
      expect(vi.mocked(setDoc)).not.toHaveBeenCalled();

      // Avançar timers para depois do debounce (300ms)
      vi.advanceTimersByTime(350);

      // Aguardar chamada assíncrona com timeout menor
      await waitFor(() => {
        expect(vi.mocked(setDoc)).toHaveBeenCalledWith(
          expect.anything(), // doc ref
          { theme: 'dark' },
          { merge: true }
        );
      }, { timeout: 1000 });
    }, 10000);

    it('A7: não deve gravar no Firestore se usuário não logado', async () => {
      // Usuário não logado
      vi.mocked(useAuth).mockReturnValue({ user: null });

      render(
        <ThemeProvider>
          <TestComponent />
        </ThemeProvider>
      );

      fireEvent.click(screen.getByTestId('set-dark'));
      
      // Avançar timers
      vi.advanceTimersByTime(350);

      // Aguardar um pouco para garantir que não há chamadas
      await vi.advanceTimersByTimeAsync(100);

      expect(vi.mocked(setDoc)).not.toHaveBeenCalled();
    }, 10000);
  });
});