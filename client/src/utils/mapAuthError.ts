import { t } from '../i18n';

export function mapAuthErrorToMessage(code?: string): string {
  switch (code) {
    case 'auth/invalid-email':
      return t.authInvalidEmail;
    case 'auth/user-not-found':
      return 'E-mail não encontrado.';
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return t.authWrongPassword;
    case 'auth/too-many-requests':
      return t.authTooManyRequests;
    case 'auth/email-already-in-use':
      return t.authEmailInUse;
    case 'auth/weak-password':
      return t.authWeakPassword;
    case 'auth/network-request-failed':
      return t.authNetworkError;
    case 'auth/requires-recent-login':
      return 'Por favor, faça login novamente para continuar.';
    default:
      return t.authGeneric;
  }
}