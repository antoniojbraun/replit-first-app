import { describe, it, expect } from 'vitest';
import { mapAuthErrorToMessage } from '../../../client/src/utils/authErrors';
import { errorMessages } from '../../fixtures/test-data';

describe('Auth Error Mapping', () => {
  it('TC-UI-001: deve mapear erros Firebase para português', () => {
    Object.entries(errorMessages).forEach(([errorCode, expectedMessage]) => {
      expect(mapAuthErrorToMessage(errorCode)).toBe(expectedMessage);
    });
  });

  it('deve retornar mensagem genérica para códigos desconhecidos', () => {
    expect(mapAuthErrorToMessage('auth/unknown-error')).toBe('Não foi possível entrar. Tente novamente.');
    expect(mapAuthErrorToMessage('')).toBe('Não foi possível entrar. Tente novamente.');
    expect(mapAuthErrorToMessage(undefined as any)).toBe('Não foi possível entrar. Tente novamente.');
  });

  it('deve ser case-sensitive para códigos de erro', () => {
    expect(mapAuthErrorToMessage('AUTH/INVALID-EMAIL')).toBe('Não foi possível entrar. Tente novamente.');
    expect(mapAuthErrorToMessage('auth/INVALID-EMAIL')).toBe('Não foi possível entrar. Tente novamente.');
  });
});