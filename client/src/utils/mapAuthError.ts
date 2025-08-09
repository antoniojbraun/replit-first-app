import { t } from '../i18n';

export function mapAuthErrorToMessage(code?: string): string {
  switch (code) {
    case 'auth/invalid-email':
      return t.authInvalidEmail;
    case 'auth/user-not-found':
    case 'auth/wrong-password':
      return t.authWrongPassword;
    case 'auth/too-many-requests':
      return t.authTooManyRequests;
    case 'auth/email-already-in-use':
      return t.authEmailInUse;
    case 'auth/weak-password':
      return t.authWeakPassword;
    case 'auth/network-request-failed':
      return t.authNetworkError;
    default:
      return t.authGeneric;
  }
}