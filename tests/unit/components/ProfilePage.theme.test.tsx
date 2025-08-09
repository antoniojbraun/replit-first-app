import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { ThemeProvider } from '../../../client/src/theme/ThemeProvider';
import ProfilePage from '../../../client/src/pages/ProfilePage';

// Mock Firebase
const mockSetDoc = vi.fn();
const mockGetDoc = vi.fn();
const mockDoc = vi.fn();

vi.mock('../../../client/src/services/firebase', () => ({
  auth: { currentUser: null },
  db: {},
}));

vi.mock('firebase/firestore', () => ({
  doc: mockDoc,
  getDoc: mockGetDoc,
  setDoc: mockSetDoc
}));

// Mock useAuth hook com usuário logado para ProfilePage
const mockUseAuth = vi.fn(() => ({ 
  user: { uid: 'test-uid', email: 'test@test.com', displayName: 'Test User' } 
}));

vi.mock('../../../client/src/hooks/useAuth', () => ({
  useAuth: mockUseAuth
}));

// Mock useUserDoc
const mockUseUserDoc = vi.fn(() => ({
  userDoc: { 
    name: 'Test User', 
    email: 'test@test.com',
    phone: '123456789',
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-15')
  },
  loading: false
}));

vi.mock('../../../client/src/hooks/useUserDoc', () => ({
  useUserDoc: mockUseUserDoc
}));

// Mock other services
vi.mock('../../../client/src/services/auth', () => ({
  updateUserPassword: vi.fn(),
  updateUserDisplayName: vi.fn()
}));

vi.mock('../../../client/src/services/users', () => ({
  saveUserProfile: vi.fn()
}));

vi.mock('@/hooks/use-toast', () => ({
  useToast: () => ({ toast: vi.fn() })
}));

describe('ProfilePage - Seção Aparência (B9-B12)', () => {
  beforeEach(() => {
    localStorage.clear();
    (document.documentElement.classList as any).classes = new Set();
    vi.clearAllMocks();
    vi.useFakeTimers();
    
    mockSetDoc.mockClear();
    mockGetDoc.mockClear();
    mockDoc.mockClear();
  });

  afterEach(() => {
    localStorage.clear();
    (document.documentElement.classList as any).classes = new Set();
    vi.useRealTimers();
  });

  describe('B9: Renderiza rótulos pt-BR e acessibilidade', () => {
    it('deve exibir seção Aparência com rótulos em português', () => {
      render(
        <ThemeProvider>
          <ProfilePage />
        </ThemeProvider>
      );

      // Verificar títulos e descrições em português
      expect(screen.getByText('Aparência')).toBeInTheDocument();
      expect(screen.getByText('Escolha entre claro e escuro.')).toBeInTheDocument();
      expect(screen.getByText('Modo escuro')).toBeInTheDocument();
    });

    it('deve ter toggle com atributos de acessibilidade corretos', () => {
      render(
        <ThemeProvider>
          <ProfilePage />
        </ThemeProvider>
      );

      const toggle = screen.getByTestId('toggle-dark-mode');
      
      // Verificar atributos ARIA
      expect(toggle).toHaveAttribute('role', 'switch');
      expect(toggle).toHaveAttribute('aria-checked', 'false'); // inicia light
      expect(toggle).toHaveAttribute('aria-label', expect.stringContaining('Ativar modo escuro'));
      
      // Verificar screen reader text
      expect(screen.getByText('Ativar modo escuro')).toBeInTheDocument();
    });
  });

  describe('B10: Clique no switch chama toggle e reflete UI', () => {
    it('deve alternar aria-checked ao clicar no toggle', () => {
      render(
        <ThemeProvider>
          <ProfilePage />
        </ThemeProvider>
      );

      const toggle = screen.getByTestId('toggle-dark-mode');
      
      // Estado inicial - light mode
      expect(toggle).toHaveAttribute('aria-checked', 'false');
      expect((document.documentElement.classList as any).contains('dark')).toBe(false);

      // Clicar no toggle
      fireEvent.click(toggle);

      // Estado após clique - dark mode
      expect(toggle).toHaveAttribute('aria-checked', 'true');
      expect((document.documentElement.classList as any).contains('dark')).toBe(true);
      
      // Verificar mudança no aria-label
      expect(toggle).toHaveAttribute('aria-label', expect.stringContaining('Desativar modo escuro'));
    });

    it('deve alternar classes visuais do toggle', () => {
      render(
        <ThemeProvider>
          <ProfilePage />
        </ThemeProvider>
      );

      const toggle = screen.getByTestId('toggle-dark-mode');
      
      // Estado inicial - deve ter classe para light mode
      expect(toggle).toHaveClass('bg-gray-300');

      fireEvent.click(toggle);

      // Estado após clique - deve ter classe para dark mode  
      expect(toggle).toHaveClass('bg-indigo-600');
    });
  });

  describe('B11: Persistência end-to-end (integration)', () => {
    it('deve salvar no localStorage e Firestore quando usuário logado', async () => {
      render(
        <ThemeProvider>
          <ProfilePage />
        </ThemeProvider>
      );

      const toggle = screen.getByTestId('toggle-dark-mode');
      
      // Clicar no toggle
      fireEvent.click(toggle);

      // Verificar localStorage atualizado imediatamente
      expect(localStorage.getItem('theme')).toBe('dark');

      // Avançar timers para debounce
      vi.advanceTimersByTime(350);

      // Verificar chamada ao Firestore
      expect(mockSetDoc).toHaveBeenCalledWith(
        expect.anything(),
        { theme: 'dark' },
        { merge: true }
      );
    });
  });

  describe('B12: Mantém layout mobile-first e não quebra Profile', () => {
    it('deve renderizar ProfilePage completamente com seção Aparência', () => {
      render(
        <ThemeProvider>
          <ProfilePage />
        </ThemeProvider>
      );

      // Verificar elementos principais da ProfilePage ainda presentes
      expect(screen.getByText('Perfil')).toBeInTheDocument();
      expect(screen.getByText('Informações pessoais')).toBeInTheDocument();
      expect(screen.getByText('Segurança')).toBeInTheDocument();
      expect(screen.getByText('Aparência')).toBeInTheDocument(); // Nova seção
      
      // Verificar formulários funcionais
      expect(screen.getByTestId('input-profile-name')).toBeInTheDocument();
      expect(screen.getByTestId('input-profile-phone')).toBeInTheDocument();
      expect(screen.getByTestId('button-save-profile')).toBeInTheDocument();
      
      // Verificar toggle da aparência
      expect(screen.getByTestId('toggle-dark-mode')).toBeInTheDocument();
    });

    it('deve manter responsividade mobile-first', () => {
      render(
        <ThemeProvider>
          <ProfilePage />
        </ThemeProvider>
      );

      const toggle = screen.getByTestId('toggle-dark-mode');
      
      // Toggle deve ter tamanho adequado para touch (pelo menos 44px)
      const styles = getComputedStyle(toggle);
      // Em classes Tailwind: h-7 w-12 = 28px x 48px
      expect(toggle).toHaveClass('h-7'); // 28px altura
      expect(toggle).toHaveClass('w-12'); // 48px largura
      
      // Verificar classes de spacing e layout mobile-first
      expect(toggle.parentElement).toHaveClass('flex', 'items-center', 'justify-between');
    });
  });

  describe('Smoke test - Robustez geral', () => {
    it('não deve quebrar quando tema inválido no localStorage', () => {
      localStorage.setItem('theme', 'invalid');
      
      expect(() => {
        render(
          <ThemeProvider>
            <ProfilePage />
          </ThemeProvider>
        );
      }).not.toThrow();

      // Deve funcionar normalmente
      expect(screen.getByTestId('toggle-dark-mode')).toBeInTheDocument();
      expect(screen.getByTestId('toggle-dark-mode')).toHaveAttribute('aria-checked', 'false');
    });

    it('deve funcionar sem usuário logado', () => {
      mockUseAuth.mockReturnValue({ user: null });
      
      expect(() => {
        render(
          <ThemeProvider>
            <ProfilePage />
          </ThemeProvider>
        );
      }).not.toThrow();
    });
  });
});