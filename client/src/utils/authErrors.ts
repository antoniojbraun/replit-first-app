// Mapeamento de erros do Firebase para mensagens amigáveis em português
export function mapAuthErrorToMessage(code: string): string {
  switch (code) {
    case 'auth/invalid-email':
      return 'E-mail inválido.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'E-mail ou senha incorretos.';
    case 'auth/too-many-requests':
      return 'Muitas tentativas. Tente novamente mais tarde.';
    case 'auth/weak-password':
      return 'A senha deve ter pelo menos 6 caracteres.';
    case 'auth/email-already-in-use':
      return 'Este e-mail já está sendo usado.';
    case 'auth/unauthorized-domain':
      return 'Domínio não autorizado. Entre em contato com o suporte.';
    case 'auth/popup-blocked':
      return 'Popup foi bloqueado. Permita popups e tente novamente.';
    case 'auth/popup-closed-by-user':
      return 'Login foi cancelado.';
    case 'auth/network-request-failed':
      return 'Erro de conexão. Verifique sua internet.';
    case 'auth/operation-not-allowed':
      return 'Método de login não permitido.';
    default:
      return 'Não foi possível entrar. Tente novamente.';
  }
}