import { describe, it, expect, vi, beforeEach } from 'vitest';
import { getUserDoc, ensureUserDocOnSignUp, saveUserProfile } from '../../../client/src/services/users';

// Mock Firestore functions
vi.mock('firebase/firestore', () => ({
  doc: vi.fn(),
  getDoc: vi.fn(),
  setDoc: vi.fn(),
  updateDoc: vi.fn(),
  serverTimestamp: vi.fn(() => ({ seconds: Date.now() / 1000 }))
}));

vi.mock('../../../client/src/services/firebase', () => ({
  db: {}
}));

describe('Users Service', () => {
  let mockDoc: any;
  let mockGetDoc: any;
  let mockSetDoc: any;
  let mockServerTimestamp: any;

  beforeEach(async () => {
    vi.clearAllMocks();
    console.log = vi.fn();
    console.error = vi.fn();
    
    // Get mocked functions
    const firestore = await import('firebase/firestore');
    mockDoc = firestore.doc;
    mockGetDoc = firestore.getDoc;
    mockSetDoc = firestore.setDoc;
    mockServerTimestamp = firestore.serverTimestamp;
  });

  describe('ensureUserDocOnSignUp', () => {
    it('TC-PROF-003: deve criar documento apenas se não existir', async () => {
      // Arrange - Documento não existe
      const mockDocRef = { path: 'users/test-uid' };
      mockDoc.mockReturnValue(mockDocRef);
      mockGetDoc.mockResolvedValueOnce({
        exists: () => false
      });
      mockSetDoc.mockResolvedValue(undefined);

      // Simular verificação pós-criação
      mockGetDoc.mockResolvedValueOnce({
        exists: () => true,
        data: () => ({ email: 'test@exemplo.com' })
      });

      // Act
      await ensureUserDocOnSignUp('test-uid', 'test@exemplo.com');

      // Assert
      expect(mockSetDoc).toHaveBeenCalledWith(
        mockDocRef,
        expect.objectContaining({
          uid: 'test-uid',
          email: 'test@exemplo.com',
          name: '',
          phone: '',
          createdAt: expect.any(Object),
          updatedAt: expect.any(Object)
        })
      );
    });

    it('TC-PROF-003: deve pular criação se documento já existir', async () => {
      // Arrange - Documento já existe
      const mockDocRef = { path: 'users/existing-uid' };
      mockDoc.mockReturnValue(mockDocRef);
      mockGetDoc.mockResolvedValue({
        exists: () => true
      });

      // Act
      await ensureUserDocOnSignUp('existing-uid', 'existing@exemplo.com');

      // Assert
      expect(mockSetDoc).not.toHaveBeenCalled();
      expect(console.log).toHaveBeenCalledWith(
        '[ensureUserDocOnSignUp] doc already exists, skipping creation'
      );
    });
  });

  describe('saveUserProfile', () => {
    it('TC-PROF-001: deve salvar com merge=true e updatedAt', async () => {
      // Arrange
      const mockDocRef = { path: 'users/test-uid' };
      mockDoc.mockReturnValue(mockDocRef);
      mockSetDoc.mockResolvedValue(undefined);
      mockGetDoc.mockResolvedValue({
        exists: () => true,
        data: () => ({ name: 'João Silva', phone: '+55 11 99999-9999' })
      });

      const profileData = {
        name: 'João Silva',
        phone: '+55 11 99999-9999'
      };

      // Act
      const result = await saveUserProfile('test-uid', profileData);

      // Assert
      expect(mockSetDoc).toHaveBeenCalledWith(
        mockDocRef,
        {
          ...profileData,
          updatedAt: expect.any(Object)
        },
        { merge: true }
      );

      expect(result).toEqual({ name: 'João Silva', phone: '+55 11 99999-9999' });
    });

    it('deve propagar erros do Firestore', async () => {
      // Arrange
      const mockDocRef = { path: 'users/test-uid' };
      mockDoc.mockReturnValue(mockDocRef);
      const firestoreError = new Error('Firestore error');
      mockSetDoc.mockRejectedValue(firestoreError);

      // Act & Assert
      await expect(saveUserProfile('test-uid', { name: 'Test' }))
        .rejects.toThrow('Firestore error');

      expect(console.error).toHaveBeenCalledWith(
        '[saveUserProfile] error writing to Firestore:',
        firestoreError
      );
    });
  });

  describe('getUserDoc', () => {
    it('deve retornar dados do usuário quando documento existir', async () => {
      // Arrange
      const mockDocRef = { path: 'users/test-uid' };
      mockDoc.mockReturnValue(mockDocRef);
      mockGetDoc.mockResolvedValue({
        exists: () => true,
        data: () => ({
          uid: 'test-uid',
          email: 'test@exemplo.com',
          name: 'João Silva',
          phone: '+55 11 99999-9999',
          createdAt: { toDate: () => new Date('2025-01-01') },
          updatedAt: { toDate: () => new Date('2025-01-02') }
        })
      });

      // Act
      const result = await getUserDoc('test-uid');

      // Assert
      expect(result).toEqual({
        uid: 'test-uid',
        email: 'test@exemplo.com',
        name: 'João Silva',
        phone: '+55 11 99999-9999',
        createdAt: new Date('2025-01-01'),
        updatedAt: new Date('2025-01-02')
      });
    });

    it('deve retornar null quando documento não existir', async () => {
      // Arrange
      const mockDocRef = { path: 'users/nonexistent-uid' };
      mockDoc.mockReturnValue(mockDocRef);
      mockGetDoc.mockResolvedValue({
        exists: () => false
      });

      // Act
      const result = await getUserDoc('nonexistent-uid');

      // Assert
      expect(result).toBeNull();
    });
  });
});