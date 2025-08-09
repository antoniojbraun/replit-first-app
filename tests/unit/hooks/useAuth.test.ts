import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useAuth } from '../../../client/src/hooks/useAuth';

// Mock Firebase
vi.mock('firebase/auth', () => ({
  onAuthStateChanged: vi.fn()
}));

vi.mock('../../../client/src/services/firebase', () => ({
  auth: {}
}));

describe('useAuth Hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('deve inicializar com loading=true', () => {
    const { onAuthStateChanged } = require('firebase/auth');
    onAuthStateChanged.mockImplementation((auth, callback) => {
      // Simula Firebase ainda carregando
      return () => {}; // unsubscribe function
    });

    const { result } = renderHook(() => useAuth());

    expect(result.current.loading).toBe(true);
    expect(result.current.user).toBeNull();
  });

  it('deve atualizar user quando autenticado', async () => {
    const mockUser = { uid: 'test-uid', email: 'test@example.com' };
    const { onAuthStateChanged } = require('firebase/auth');
    
    onAuthStateChanged.mockImplementation((auth, callback) => {
      // Simula usuário logado
      setTimeout(() => callback(mockUser), 0);
      return () => {};
    });

    const { result, waitForNextUpdate } = renderHook(() => useAuth());

    // Aguardar atualização
    await waitForNextUpdate();

    expect(result.current.loading).toBe(false);
    expect(result.current.user).toEqual(mockUser);
  });

  it('deve atualizar para null quando deslogado', async () => {
    const { onAuthStateChanged } = require('firebase/auth');
    
    onAuthStateChanged.mockImplementation((auth, callback) => {
      // Simula usuário deslogado
      setTimeout(() => callback(null), 0);
      return () => {};
    });

    const { result, waitForNextUpdate } = renderHook(() => useAuth());

    await waitForNextUpdate();

    expect(result.current.loading).toBe(false);
    expect(result.current.user).toBeNull();
  });
});