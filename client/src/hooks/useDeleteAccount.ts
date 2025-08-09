import { useState } from 'react';
import { useLocation } from 'wouter';
import { useAuth } from './useAuth';
import { reauthUser, deleteAccountAndData, mapReauthError, mapDeleteError } from '../services/authHelpers';
import { useToast } from './use-toast';
import { t } from '../i18n';

export function useDeleteAccount() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [reauthenticating, setReauthenticating] = useState(false);

  const deleteAccount = async (password?: string) => {
    if (!user) {
      throw new Error('not-logged-in');
    }

    setLoading(true);
    
    try {
      // Etapa 1: Reautenticação
      setReauthenticating(true);
      toast({
        title: t.deleteAccountReauth,
        description: t.deleteAccountReauthDesc,
      });

      await reauthUser(user, { password });
      setReauthenticating(false);

      // Etapa 2: Exclusão
      toast({
        title: t.deleteAccountDeleting,
        description: t.deleteAccountDeletingDesc,
      });

      await deleteAccountAndData(user);

      // Sucesso
      toast({
        title: t.deleteAccountSuccess,
        description: t.deleteAccountSuccessDesc,
      });

      // Redirecionar para página inicial
      setLocation('/');
      
    } catch (error: any) {
      console.error('[useDeleteAccount] Erro:', error);
      
      setReauthenticating(false);
      
      let errorMessage: string;
      
      if (error.code) {
        // Tentar mapear erro de reautenticação primeiro
        if (error.code.includes('auth/wrong-password') || error.code.includes('auth/popup')) {
          errorMessage = mapReauthError(error.code);
        } else {
          errorMessage = mapDeleteError(error.code);
        }
      } else if (error.message === 'missing-password') {
        errorMessage = mapReauthError('missing-password');
      } else {
        errorMessage = t.deleteAccountGenericError;
      }

      toast({
        title: t.deleteAccountError,
        description: errorMessage,
        variant: "destructive",
      });

      throw error;
    } finally {
      setLoading(false);
    }
  };

  return {
    deleteAccount,
    loading,
    reauthenticating,
  };
}