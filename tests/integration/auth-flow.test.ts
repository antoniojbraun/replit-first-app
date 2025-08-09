import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import React from 'react';
import SignupPage from '../../client/src/pages/SignupPage';

// Mock do Firebase
vi.mock('../../client/src/services/firebase', () => ({
  auth: { currentUser: null },
  db: {},
  googleProvider: {}
}));

vi.mock('../../client/src/services/auth', () => ({
  signUp: vi.fn(),
  signInWithGoogle: vi.fn()
}));

vi.mock('../../client/src/hooks/use-toast', () => ({
  useToast: () => ({
    toast: vi.fn()
  })
}));

vi.mock('wouter', () => ({
  useLocation: () => ['/', vi.fn()]
}));

describe('Auth Flow Integration', () => {
  let queryClient: QueryClient;

  beforeEach(() => {
    queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
        mutations: { retry: false }
      }
    });
    vi.clearAllMocks();
  });

  const renderWithProviders = (component: React.ReactElement) => {
    return render(
      React.createElement(QueryClientProvider, { client: queryClient }, component)
    );
  };

  it('TC-AUTH-001: deve mostrar formulário de cadastro', () => {
    renderWithProviders(React.createElement(SignupPage));

    expect(screen.getByText('Criar conta')).toBeInTheDocument();
    expect(screen.getByLabelText('E-mail')).toBeInTheDocument();
    expect(screen.getByLabelText('Senha')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Criar conta' })).toBeInTheDocument();
    expect(screen.getByText('Criar conta com Google')).toBeInTheDocument();
  });

  it('deve validar campos obrigatórios', async () => {
    renderWithProviders(React.createElement(SignupPage));

    const submitButton = screen.getByRole('button', { name: 'Criar conta' });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText('Campo obrigatório')).toBeInTheDocument();
    });
  });

  it('deve validar formato de email', async () => {
    renderWithProviders(React.createElement(SignupPage));

    const emailInput = screen.getByLabelText('E-mail');
    fireEvent.change(emailInput, { target: { value: 'email-invalido' } });

    const submitButton = screen.getByRole('button', { name: 'Criar conta' });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText('E-mail inválido')).toBeInTheDocument();
    });
  });
});