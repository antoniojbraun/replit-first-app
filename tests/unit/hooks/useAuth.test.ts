import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { useAuth } from '../../../client/src/hooks/useAuth';

// Mock Firebase
vi.mock('firebase/auth', () => ({
  onAuthStateChanged: vi.fn()
}));

vi.mock('../../../client/src/services/firebase', () => ({
  auth: {}
}));

describe('useAuth Hook', () => {
  let mockOnAuthStateChanged: any;

  beforeEach(async () => {
    vi.clearAllMocks();
    const authModule = await import('firebase/auth');
    mockOnAuthStateChanged = authModule.onAuthStateChanged;
  });

  it('deve inicializar com loading=true', () => {
    vi.mocked(mockOnAuthStateChanged).mockImplementation((auth, callback) => {
      // Simula Firebase ainda carregando
      return () => {}; // unsubscribe function
    });

    const { result } = renderHook(() => useAuth());

    expect(result.current.loading).toBe(true);
    expect(result.current.user).toBeNull();
  });

  it('deve atualizar user quando autenticado', async () => {
    const mockUser = { uid: 'test-uid', email: 'test@example.com' };
    
    vi.mocked(mockOnAuthStateChanged).mockImplementation((auth, callback) => {
      // Simula usuário logado
      setTimeout(() => callback(mockUser), 0);
      return () => {};
    });

    const { result } = renderHook(() => useAuth());

    // Aguardar atualização
    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.user).toEqual(mockUser);
  });

  it('deve atualizar para null quando deslogado', async () => {
    vi.mocked(mockOnAuthStateChanged).mockImplementation((auth, callback) => {
      // Simula usuário deslogado
      setTimeout(() => callback(null), 0);
      return () => {};
    });

    const { result } = renderHook(() => useAuth());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.user).toBeNull();
  });
});