import { useState, useEffect } from "react";
import { useAuth } from "../hooks/useAuth";
import { useUserDoc } from "../hooks/useUserDoc";
import { updateUserPassword, sendPasswordReset, updateUserDisplayName } from "../services/auth";
import { saveUserProfile } from "../services/users";
import { User, Key, Mail, AlertTriangle } from "lucide-react";
import FormInput from "../components/FormInput";
import Button from "../components/Button";
import DeleteAccountModal from "../components/DeleteAccountModal";
import { useToast } from "@/hooks/use-toast";
import { t } from "../i18n";

export default function ProfilePage() {
  const { user } = useAuth();
  const { userDoc, loading } = useUserDoc(user?.uid);
  const { toast } = useToast();
  
  console.log('[ProfilePage] mounted with uid:', user?.uid);

  // Profile form state
  const [name, setName] = useState(userDoc?.name || "");
  const [phone, setPhone] = useState(userDoc?.phone || "");
  const [saving, setSaving] = useState(false);

  // Password form state
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [updatingPassword, setUpdatingPassword] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Update form values when userDoc changes
  useEffect(() => {
    if (userDoc) {
      setName(userDoc.name || "");
      setPhone(userDoc.phone || "");
    }
  }, [userDoc]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.uid) return;
    
    setSaving(true);
    setErrors({});

    try {
      // Save to Firestore with proper logging
      await saveUserProfile(user.uid, { name, phone });

      // Update displayName in Auth if name changed  
      if (user && name !== user.displayName) {
        await updateUserDisplayName(user, name);
      }

      toast({
        title: t.profileSaved,
      });
    } catch (error: any) {
      console.error("Profile update error:", error);
      toast({
        title: t.profileUpdateError,
        description: t.profileUpdateError,
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpdatingPassword(true);
    setErrors({});

    // Validate passwords
    if (newPassword.length < 6) {
      setErrors({ newPassword: t.fieldPasswordMin });
      setUpdatingPassword(false);
      return;
    }

    if (newPassword !== confirmNewPassword) {
      setErrors({ confirmNewPassword: t.fieldPasswordMin });
      setUpdatingPassword(false);
      return;
    }

    try {
      await updateUserPassword(newPassword);
      setNewPassword("");
      setConfirmNewPassword("");
      toast({
        title: "Password updated",
        description: "Your password has been changed successfully.",
      });
    } catch (error: any) {
      console.error("Password update error:", error);
      let errorMessage = "Failed to update password. Please try again.";
      
      if (error.code === "auth/requires-recent-login") {
        errorMessage = "Please sign out and sign back in, then try changing your password.";
      }
      
      toast({
        title: "Password update failed",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setUpdatingPassword(false);
    }
  };

  const handlePasswordReset = async () => {
    if (!user?.email) return;

    try {
      await sendPasswordReset(user.email);
      toast({
        title: "Password reset sent",
        description: "Check your email for password reset instructions.",
      });
    } catch (error: any) {
      console.error("Password reset error:", error);
      toast({
        title: "Failed to send reset email",
        description: "Please try again later.",
        variant: "destructive",
      });
    }
  };

  const formatDate = (timestamp: any) => {
    if (!timestamp) return "N/A";
    
    let date: Date;
    if (timestamp.toDate && typeof timestamp.toDate === 'function') {
      // Firestore Timestamp
      date = timestamp.toDate();
    } else if (timestamp instanceof Date) {
      // Already a Date object
      date = timestamp;
    } else if (typeof timestamp === 'string' || typeof timestamp === 'number') {
      // String or number timestamp
      date = new Date(timestamp);
    } else {
      return "N/A";
    }
    
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric"
    });
  };

  if (!user) {
    return null;
  }

  const displayName = userDoc?.name || user.displayName || user.email?.charAt(0).toUpperCase() || "U";

  return (
    <div className="p-6">
      <div className="max-w-md mx-auto space-y-6">
        {/* Profile Header */}
        <div className="text-center">
          <div className="w-20 h-20 bg-gradient-to-br from-primary to-primary/80 rounded-full mx-auto mb-4 flex items-center justify-center">
            <span className="text-2xl font-semibold text-white" data-testid="profile-avatar">
              {displayName.charAt(0)}
            </span>
          </div>
          <h1 className="text-2xl font-semibold text-gray-900">{t.profileTitle}</h1>
          <p className="text-gray-600">Gerencie suas informações da conta</p>
        </div>

        {/* Profile Information */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Informações pessoais</h2>
          
          <form onSubmit={handleUpdateProfile} className="space-y-4">
            {/* Email (readonly) */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
              <div className="relative">
                <input
                  type="email"
                  value={user.email || ""}
                  className="w-full px-4 py-3 pl-12 border border-gray-300 rounded-lg bg-gray-50 text-gray-600 cursor-not-allowed"
                  readOnly
                  data-testid="input-profile-email"
                />
                <Mail className="w-5 h-5 text-gray-400 absolute left-4 top-1/2 transform -translate-y-1/2" />
              </div>
              <p className="text-xs text-gray-500 mt-1">O e-mail não pode ser alterado</p>
            </div>

            <FormInput
              label="Nome completo"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Digite seu nome completo"
              data-testid="input-profile-name"
            />

            <FormInput
              label="Telefone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Digite seu telefone"
              data-testid="input-profile-phone"
            />

            <Button
              type="submit"
              loading={saving}
              className="w-full"
              data-testid="button-save-profile"
            >
              {saving ? "Salvando..." : "Salvar alterações"}
            </Button>
          </form>
        </div>

        {/* Security Settings */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Segurança</h2>
          
          <form onSubmit={handleChangePassword} className="space-y-4">
            <FormInput
              label="Nova senha"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Digite a nova senha"
              minLength={6}
              error={errors.newPassword}
              data-testid="input-new-password"
            />

            <FormInput
              label="Confirmar nova senha"
              type="password"
              value={confirmNewPassword}
              onChange={(e) => setConfirmNewPassword(e.target.value)}
              placeholder="Confirme a nova senha"
              minLength={6}
              error={errors.confirmNewPassword}
              data-testid="input-confirm-new-password"
            />

            <Button
              type="submit"
              loading={updatingPassword}
              className="w-full bg-orange-500 hover:bg-orange-600"
              data-testid="button-update-password"
            >
              {updatingPassword ? "Atualizando..." : "Atualizar senha"}
            </Button>
          </form>
        </div>

        {/* Account Actions */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Ações da conta</h2>
          
          <button
            onClick={handlePasswordReset}
            className="w-full flex items-center justify-between p-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            data-testid="button-password-reset"
          >
            <div className="flex items-center space-x-3">
              <Key className="w-5 h-5 text-gray-600" />
              <span className="text-gray-700">Enviar e-mail de redefinição de senha</span>
            </div>
            <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path>
            </svg>
          </button>
        </div>

        {/* Danger Zone */}
        <div className="bg-red-50 border border-red-200 rounded-xl p-6">
          <div className="flex items-center space-x-3 mb-4">
            <AlertTriangle className="w-6 h-6 text-red-600" />
            <h2 className="text-lg font-semibold text-red-800">{t.deleteAccountDanger}</h2>
          </div>
          
          <p className="text-sm text-red-700 mb-4">
            {t.deleteAccountWarning}
          </p>

          <Button
            onClick={() => setShowDeleteModal(true)}
            className="bg-red-600 hover:bg-red-700 text-white"
            data-testid="button-delete-account"
          >
            {t.deleteAccount}
          </Button>
        </div>

        {/* Account Stats */}
        <div className="bg-gray-100 rounded-xl p-4">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">Membro desde</span>
            <span className="text-gray-900 font-medium" data-testid="text-member-since">
              {formatDate(userDoc?.createdAt)}
            </span>
          </div>
          <div className="flex items-center justify-between text-sm mt-2">
            <span className="text-gray-600">Última atualização</span>
            <span className="text-gray-900 font-medium" data-testid="text-last-updated">
              {formatDate(userDoc?.updatedAt)}
            </span>
          </div>
        </div>

        {/* Delete Account Modal */}
        <DeleteAccountModal
          isOpen={showDeleteModal}
          onClose={() => setShowDeleteModal(false)}
        />
      </div>
    </div>
  );
}
