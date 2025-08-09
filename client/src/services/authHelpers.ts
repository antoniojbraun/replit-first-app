import {
  EmailAuthProvider,
  GoogleAuthProvider,
  reauthenticateWithCredential,
  reauthenticateWithPopup,
  deleteUser,
  User,
} from 'firebase/auth';
import { doc, deleteDoc } from 'firebase/firestore';
import { auth, db } from './firebase';

export async function reauthUser(user: User, opts: { password?: string }): Promise<string> {
  console.log('[reauthUser] Iniciando reautenticação para usuário:', user.uid);
  
  const providerIds = user.providerData.map(p => p.providerId);
  console.log('[reauthUser] Provedores disponíveis:', providerIds);
  
  if (providerIds.includes('password')) {
    if (!opts.password) {
      throw new Error('missing-password');
    }
    console.log('[reauthUser] Reautenticando com senha...');
    const cred = EmailAuthProvider.credential(user.email!, opts.password);
    await reauthenticateWithCredential(user, cred);
    console.log('[reauthUser] Reautenticação com senha bem-sucedida');
    return 'password';
  }
  
  // Default para Google
  console.log('[reauthUser] Reautenticando com Google...');
  const google = new GoogleAuthProvider();
  await reauthenticateWithPopup(user, google);
  console.log('[reauthUser] Reautenticação com Google bem-sucedida');
  return 'google';
}

export async function deleteAccountAndData(user: User): Promise<void> {
  console.log('[deleteAccountAndData] Iniciando exclusão para usuário:', user.uid);
  
  try {
    // 1) Apaga dados no Firestore PRIMEIRO (antes de perder auth.uid)
    console.log('[deleteAccountAndData] Deletando documento Firestore...');
    await deleteDoc(doc(db, 'users', user.uid));
    console.log('[deleteAccountAndData] Documento Firestore deletado com sucesso');
    
    // 2) Apaga a conta no Auth (precisa estar reautenticado)
    console.log('[deleteAccountAndData] Deletando usuário do Auth...');
    await deleteUser(user);
    console.log('[deleteAccountAndData] Usuário deletado do Auth com sucesso');
    
  } catch (error: any) {
    console.error('[deleteAccountAndData] Erro durante exclusão:', error);
    throw error;
  }
}

// Mapear erros de reautenticação para português
export function mapReauthError(errorCode: string): string {
  switch (errorCode) {
    case 'auth/wrong-password':
      return 'Senha incorreta. Verifique e tente novamente.';
    case 'auth/user-mismatch':
      return 'Conta não corresponde. Tente novamente.';
    case 'auth/user-not-found':
      return 'Usuário não encontrado.';
    case 'auth/requires-recent-login':
      return 'Reautenticação necessária. Tente novamente.';
    case 'auth/popup-blocked':
      return 'Pop-up bloqueado. Permita pop-ups e tente novamente.';
    case 'auth/popup-closed-by-user':
      return 'Processo cancelado.';
    case 'auth/cancelled-popup-request':
      return 'Processo cancelado.';
    case 'missing-password':
      return 'Digite sua senha atual.';
    default:
      return 'Erro na reautenticação. Tente novamente.';
  }
}

// Mapear erros de exclusão para português
export function mapDeleteError(errorCode: string): string {
  switch (errorCode) {
    case 'auth/requires-recent-login':
      return 'Reautenticação expirou. Tente todo o processo novamente.';
    case 'auth/user-not-found':
      return 'Usuário não encontrado.';
    case 'permission-denied':
      return 'Permissão negada para excluir dados.';
    default:
      return 'Erro ao excluir conta. Tente novamente.';
  }
}