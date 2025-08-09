import { describe, it, expect, vi, beforeEach } from 'vitest';
import { signUp, signIn, signOutUser } from '../../../client/src/services/auth';
import { ensureUserDocOnSignUp } from '../../../client/src/services/users';

// Mock Firebase functions
vi.mock('firebase/auth', () => ({
  createUserWithEmailAndPassword: vi.fn(),
  signInWithEmailAndPassword: vi.fn(),
  signOut: vi.fn(),
  sendPasswordResetEmail: vi.fn(),
  updatePassword: vi.fn(),
  signInWithPopup: vi.fn(),
  updateProfile: vi.fn()
}));

vi.mock('../../../client/src/services/users', () => ({
  ensureUserDocOnSignUp: vi.fn()
}));

vi.mock('../../../client/src/services/firebase', () => ({
  auth: { currentUser: null },
  googleProvider: {}
}));

describe('Auth Service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('signUp', () => {
    it('TC-AUTH-001: deve criar usuário e documento Firestore', async () => {
      // Arrange
      const mockUser = { 
        uid: 'test-uid-123', 
        email: 'test@exemplo.com' 
      };
      const { createUserWithEmailAndPassword } = await import('firebase/auth');
      
      vi.mocked(createUserWithEmailAndPassword).mockResolvedValue({
        user: mockUser
      } as any);
      
      vi.mocked(ensureUserDocOnSignUp).mockResolvedValue();

      // Act
      const result = await signUp('test@exemplo.com', '123456');

      // Assert
      expect(result).toEqual(mockUser);
      expect(createUserWithEmailAndPassword).toHaveBeenCalledWith(
        expect.anything(),
        'test@exemplo.com', 
        '123456'
      );
      expect(ensureUserDocOnSignUp).toHaveBeenCalledWith(
        'test-uid-123', 
        'test@exemplo.com'
      );
    });

    it('deve propagar erros do Firebase', async () => {
      // Arrange
      const { createUserWithEmailAndPassword } = await import('firebase/auth');
      const firebaseError = new Error('auth/weak-password');
      firebaseError.name = 'FirebaseError';
      
      vi.mocked(createUserWithEmailAndPassword).mockRejectedValue(firebaseError);

      // Act & Assert
      await expect(signUp('test@exemplo.com', '123')).rejects.toThrow('auth/weak-password');
    });
  });

  describe('signIn', () => {
    it('TC-AUTH-002: deve fazer login com email e senha', async () => {
      // Arrange
      const mockUser = { 
        uid: 'existing-user', 
        email: 'existing@exemplo.com' 
      };
      const { signInWithEmailAndPassword } = await import('firebase/auth');
      
      vi.mocked(signInWithEmailAndPassword).mockResolvedValue({
        user: mockUser
      } as any);

      // Act
      const result = await signIn('existing@exemplo.com', '123456');

      // Assert
      expect(result).toEqual(mockUser);
      expect(signInWithEmailAndPassword).toHaveBeenCalledWith(
        expect.anything(),
        'existing@exemplo.com', 
        '123456'
      );
    });
  });

  describe('signOutUser', () => {
    it('deve fazer logout corretamente', async () => {
      // Arrange
      const { signOut } = await import('firebase/auth');
      vi.mocked(signOut).mockResolvedValue();

      // Act
      await signOutUser();

      // Assert
      expect(signOut).toHaveBeenCalledWith(expect.anything());
    });
  });
});