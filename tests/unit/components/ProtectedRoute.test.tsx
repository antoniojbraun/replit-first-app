import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import React from 'react';
import ProtectedRoute from '../../../client/src/components/ProtectedRoute';

// Mock useAuth hook
vi.mock('../../../client/src/hooks/useAuth', () => ({
  useAuth: vi.fn()
}));

// Mock wouter
const mockSetLocation = vi.fn();
vi.mock('wouter', () => ({
  useLocation: () => ['/', mockSetLocation]
}));

describe('ProtectedRoute', () => {
  let useAuth: any;
  
  beforeEach(async () => {
    const authModule = await import('../../../client/src/hooks/useAuth');
    useAuth = authModule.useAuth;
  });
  
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('TC-ROUTE-001: deve mostrar loading quando carregando', () => {
    vi.mocked(useAuth).mockReturnValue({
      user: null,
      loading: true
    });

    render(
      <ProtectedRoute>
        <div>Protected Content</div>
      </ProtectedRoute>
    );

    expect(screen.getByText('Loading...')).toBeInTheDocument();
    expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
  });

  it('TC-ROUTE-001: deve redirecionar para login quando não autenticado', async () => {
    vi.mocked(useAuth).mockReturnValue({
      user: null,
      loading: false
    });

    render(
      <ProtectedRoute>
        <div>Protected Content</div>
      </ProtectedRoute>
    );

    await waitFor(() => {
      expect(mockSetLocation).toHaveBeenCalledWith('/login');
    });

    expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
  });

  it('TC-ROUTE-001: deve renderizar conteúdo quando autenticado', () => {
    vi.mocked(useAuth).mockReturnValue({
      user: { uid: 'test-uid', email: 'test@example.com' },
      loading: false
    });

    render(
      <ProtectedRoute>
        <div>Protected Content</div>
      </ProtectedRoute>
    );

    expect(screen.getByText('Protected Content')).toBeInTheDocument();
    expect(mockSetLocation).not.toHaveBeenCalled();
  });

  it('deve não redirecionar durante loading', () => {
    vi.mocked(useAuth).mockReturnValue({
      user: null,
      loading: true
    });

    render(
      <ProtectedRoute>
        <div>Protected Content</div>
      </ProtectedRoute>
    );

    expect(mockSetLocation).not.toHaveBeenCalled();
  });
});