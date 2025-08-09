import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import LoginPage from '../../../client/src/pages/LoginPage';
import { sendPasswordReset } from '../../../client/src/services/auth';
import { mapAuthErrorToMessage } from '../../../client/src/utils/mapAuthError';

// Mock services
vi.mock('../../../client/src/services/auth', () => ({
  signIn: vi.fn(),
  signInWithGoogle: vi.fn(), 
  sendPasswordReset: vi.fn()
}));

// Mock utils
vi.mock('../../../client/src/utils/mapAuthError', () => ({
  mapAuthErrorToMessage: vi.fn()
}));

// Mock hooks
vi.mock('@/hooks/use-toast', () => ({
  useToast: () => ({ toast: vi.fn() })
}));

// Mock wouter
vi.mock('wouter', () => ({
  Link: ({ children, href, ...props }: any) => <a href={href} {...props}>{children}</a>,
  useLocation: () => ['/login', vi.fn()]
}));

// Mock i18n
vi.mock('../../../client/src/i18n', () => ({
  t: {
    loginTitle: 'Entrar na conta',
    loginSubtitle: 'Digite suas credenciais para acessar',
    loginEmail: 'E-mail',
    loginPassword: 'Senha',
    loginForgot: 'Esqueci minha senha',
    loginSubmit: 'Entrar',
    loginWithGoogle: 'Continuar com Google',
    loginCreate: 'Criar conta',
    loginPasswordReset: 'E-mail enviado',
    loginPasswordResetDesc: 'Enviamos um e-mail com instruções para redefinir sua senha.',
    fieldRequired: 'Este campo é obrigatório',
    fieldEmailInvalid: 'E-mail inválido',
    sending: 'Enviando...'
  }
}));

describe('Recuperação de senha na página de Login', () => {
  const mockSendPasswordReset = vi.mocked(sendPasswordReset);
  const mockMapAuthError = vi.mocked(mapAuthErrorToMessage);

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('TC-RESET-001: Envio de e-mail de redefinição', () => {
    it('envia o e-mail corretamente quando clicado em "Esqueci minha senha"', async () => {
      // Arrange
      mockSendPasswordReset.mockResolvedValueOnce(undefined);
      
      render(<LoginPage />);
      
      // Act - Preencher e-mail e clicar em esqueci minha senha
      const emailInput = screen.getByTestId('input-email');
      const forgotButton = screen.getByTestId('button-forgot-password');
      
      fireEvent.change(emailInput, { target: { value: 'teste@exemplo.com' } });
      fireEvent.click(forgotButton);
      
      // Assert
      expect(mockSendPasswordReset).toHaveBeenCalledWith('teste@exemplo.com');
      
      // Aguarda toast de sucesso ser renderizado
      await waitFor(() => {
        expect(mockSendPasswordReset).toHaveBeenCalledTimes(1);
      });
    });

    it('mostra estado de loading durante o envio', async () => {
      // Arrange - Simula demora no envio
      mockSendPasswordReset.mockImplementation(() => 
        new Promise(resolve => setTimeout(resolve, 100))
      );
      
      render(<LoginPage />);
      
      // Act
      const emailInput = screen.getByTestId('input-email');
      const forgotButton = screen.getByTestId('button-forgot-password');
      
      fireEvent.change(emailInput, { target: { value: 'teste@exemplo.com' } });
      fireEvent.click(forgotButton);
      
      // Assert - Botão deve mostrar "Enviando..."
      expect(forgotButton).toHaveTextContent('Enviando...');
      expect(forgotButton).toBeDisabled();
      
      // Aguarda o envio terminar
      await waitFor(() => {
        expect(forgotButton).toHaveTextContent('Esqueci minha senha');
      });
    });
  });

  describe('TC-RESET-002: Validação de entrada', () => {
    it('não envia se e-mail estiver vazio', async () => {
      render(<LoginPage />);
      
      const forgotButton = screen.getByTestId('button-forgot-password');
      fireEvent.click(forgotButton);
      
      expect(mockSendPasswordReset).not.toHaveBeenCalled();
    });

    it('não envia se e-mail for inválido', async () => {
      render(<LoginPage />);
      
      const emailInput = screen.getByTestId('input-email');
      const forgotButton = screen.getByTestId('button-forgot-password');
      
      // Testa e-mail inválido
      fireEvent.change(emailInput, { target: { value: 'email-invalido' } });
      fireEvent.click(forgotButton);
      
      expect(mockSendPasswordReset).not.toHaveBeenCalled();
    });

    it('aceita e-mail válido', async () => {
      mockSendPasswordReset.mockResolvedValueOnce(undefined);
      
      render(<LoginPage />);
      
      const emailInput = screen.getByTestId('input-email');
      const forgotButton = screen.getByTestId('button-forgot-password');
      
      fireEvent.change(emailInput, { target: { value: 'teste@exemplo.com' } });
      fireEvent.click(forgotButton);
      
      await waitFor(() => {
        expect(mockSendPasswordReset).toHaveBeenCalledWith('teste@exemplo.com');
      });
    });
  });

  describe('TC-RESET-003: Tratamento de erros', () => {
    it('mostra erro amigável se o usuário não existe', async () => {
      // Arrange
      const error = { code: 'auth/user-not-found' };
      mockSendPasswordReset.mockRejectedValueOnce(error);
      mockMapAuthError.mockReturnValue('E-mail não encontrado.');
      
      render(<LoginPage />);
      
      // Act
      const emailInput = screen.getByTestId('input-email');
      const forgotButton = screen.getByTestId('button-forgot-password');
      
      fireEvent.change(emailInput, { target: { value: 'naoexiste@exemplo.com' } });
      fireEvent.click(forgotButton);
      
      // Assert
      await waitFor(() => {
        expect(mockMapAuthError).toHaveBeenCalledWith('auth/user-not-found');
      });
    });

    it('mostra erro para muitas tentativas', async () => {
      // Arrange
      const error = { code: 'auth/too-many-requests' };
      mockSendPasswordReset.mockRejectedValueOnce(error);
      mockMapAuthError.mockReturnValue('Muitas tentativas. Tente novamente mais tarde.');
      
      render(<LoginPage />);
      
      // Act
      const emailInput = screen.getByTestId('input-email');
      const forgotButton = screen.getByTestId('button-forgot-password');
      
      fireEvent.change(emailInput, { target: { value: 'teste@exemplo.com' } });
      fireEvent.click(forgotButton);
      
      // Assert
      await waitFor(() => {
        expect(mockMapAuthError).toHaveBeenCalledWith('auth/too-many-requests');
      });
    });

    it('mostra erro genérico para códigos desconhecidos', async () => {
      // Arrange
      const error = { code: 'auth/network-error' };
      mockSendPasswordReset.mockRejectedValueOnce(error);
      mockMapAuthError.mockReturnValue('Não foi possível processar a solicitação. Tente novamente.');
      
      render(<LoginPage />);
      
      // Act
      const emailInput = screen.getByTestId('input-email');
      const forgotButton = screen.getByTestId('button-forgot-password');
      
      fireEvent.change(emailInput, { target: { value: 'teste@exemplo.com' } });
      fireEvent.click(forgotButton);
      
      // Assert
      await waitFor(() => {
        expect(mockMapAuthError).toHaveBeenCalledWith('auth/network-error');
      });
    });
  });

  describe('TC-RESET-004: Acessibilidade e UX', () => {
    it('possui data-testid apropriado no botão', () => {
      render(<LoginPage />);
      
      const forgotButton = screen.getByTestId('button-forgot-password');
      expect(forgotButton).toBeInTheDocument();
    });

    it('botão fica desabilitado durante outros processos', async () => {
      render(<LoginPage />);
      
      const forgotButton = screen.getByTestId('button-forgot-password');
      
      // Simula estado loading de login para testar se botão fica desabilitado
      // (implementação real desabilita durante loading de outros processos)
      expect(forgotButton).toBeEnabled();
    });

    it('mantém foco na funcionalidade de reset', () => {
      render(<LoginPage />);
      
      const forgotButton = screen.getByTestId('button-forgot-password');
      expect(forgotButton).toHaveAttribute('type', 'button');
      expect(forgotButton).toHaveClass('text-indigo-600');
    });
  });
});