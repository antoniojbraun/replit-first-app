import { useState, useEffect } from "react";
import { useAuth } from "../hooks/useAuth";
import { useUserDoc } from "../hooks/useUserDoc";
import { updateUserPassword, updateUserDisplayName } from "../services/auth";
import { saveUserProfile } from "../services/users";
import { User, Mail, AlertTriangle, Moon, Sun } from "lucide-react";
import FormInput from "../components/FormInput";
import Button from "../components/Button";
import DeleteAccountModal from "../components/DeleteAccountModal";
import { useToast } from "@/hooks/use-toast";
import { useTheme } from "../theme/ThemeProvider";
import { t } from "../i18n";

export default function ProfilePage() {
  const { user } = useAuth();
  const { userDoc, loading } = useUserDoc(user?.uid);
  const { toast } = useToast();
  const { theme, toggleTheme } = useTheme();
  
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
        title: t.profilePasswordUpdated,
        description: "Sua senha foi alterada com sucesso.",
      });
    } catch (error: any) {
      console.error("Password update error:", error);
      let errorMessage = "Não foi possível alterar a senha. Tente novamente.";
      
      if (error.code === "auth/requires-recent-login") {
        errorMessage = "Por favor, saia da conta e entre novamente, depois tente alterar sua senha.";
      }
      
      toast({
        title: t.profilePasswordError,
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setUpdatingPassword(false);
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
    <div className="p-6 min-h-screen bg-gray-50 dark:bg-neutral-900 transition-colors">
      <div className="max-w-md mx-auto space-y-6">
        {/* Profile Header */}
        <div className="text-center">
          <div className="w-20 h-20 bg-gradient-to-br from-primary to-primary/80 rounded-full mx-auto mb-4 flex items-center justify-center">
            <span className="text-2xl font-semibold text-white" data-testid="profile-avatar">
              {displayName.charAt(0)}
            </span>
          </div>
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-neutral-100">{t.profileTitle}</h1>
          <p className="text-gray-600 dark:text-neutral-400">Gerencie suas informações da conta</p>
        </div>

        {/* Profile Information */}
        <div className="bg-white dark:bg-neutral-800 rounded-xl border border-gray-200 dark:border-neutral-700 p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-neutral-100 mb-4">Informações pessoais</h2>
          
          <form onSubmit={handleUpdateProfile} className="space-y-4">
            {/* Email (readonly) */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-neutral-300 mb-2">Email</label>
              <div className="relative">
                <input
                  type="email"
                  value={user.email || ""}
                  className="w-full px-4 py-3 pl-12 border border-gray-300 dark:border-neutral-600 rounded-lg bg-gray-50 dark:bg-neutral-700 text-gray-600 dark:text-neutral-300 cursor-not-allowed"
                  readOnly
                  data-testid="input-profile-email"
                />
                <Mail className="w-5 h-5 text-gray-400 dark:text-neutral-500 absolute left-4 top-1/2 transform -translate-y-1/2" />
              </div>
              <p className="text-xs text-gray-500 dark:text-neutral-400 mt-1">O e-mail não pode ser alterado</p>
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
        <div className="bg-white dark:bg-neutral-800 rounded-xl border border-gray-200 dark:border-neutral-700 p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-neutral-100 mb-4">Segurança</h2>
          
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

        {/* Appearance Section */}
        <div className="bg-white dark:bg-neutral-800 rounded-xl border border-gray-200 dark:border-neutral-700 p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-neutral-100 mb-2">
            {t.appearanceTitle}
          </h2>
          <p className="text-sm text-gray-600 dark:text-neutral-300 mb-4">
            {t.appearanceDesc}
          </p>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              {theme === 'dark' ? (
                <Moon className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              ) : (
                <Sun className="w-5 h-5 text-amber-500" />
              )}
              <span className="text-sm font-medium text-gray-800 dark:text-neutral-200">
                {t.appearanceDarkMode}
              </span>
            </div>
            
            <button
              type="button"
              className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 dark:focus:ring-offset-neutral-800 ${
                theme === 'dark'
                  ? 'bg-indigo-600'
                  : 'bg-gray-300 dark:bg-neutral-600'
              }`}
              role="switch"
              aria-checked={theme === 'dark'}
              aria-label={theme === 'dark' ? t.appearanceDisable : t.appearanceEnable}
              onClick={toggleTheme}
              data-testid="toggle-dark-mode"
            >
              <span className="sr-only">
                {theme === 'dark' ? t.appearanceDisable : t.appearanceEnable}
              </span>
              <span
                className={`inline-block h-5 w-5 rounded-full bg-white shadow-lg transform transition-transform duration-200 ${
                  theme === 'dark' ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Danger Zone */}
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-6">
          <div className="flex items-center space-x-3 mb-4">
            <AlertTriangle className="w-6 h-6 text-red-600 dark:text-red-500" />
            <h2 className="text-lg font-semibold text-red-800 dark:text-red-400">{t.deleteAccountDanger}</h2>
          </div>
          
          <p className="text-sm text-red-700 dark:text-red-300 mb-4">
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
        <div className="bg-gray-100 dark:bg-neutral-700 rounded-xl p-4">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600 dark:text-neutral-300">Membro desde</span>
            <span className="text-gray-900 dark:text-neutral-100 font-medium" data-testid="text-member-since">
              {formatDate(userDoc?.createdAt)}
            </span>
          </div>
          <div className="flex items-center justify-between text-sm mt-2">
            <span className="text-gray-600 dark:text-neutral-300">Última atualização</span>
            <span className="text-gray-900 dark:text-neutral-100 font-medium" data-testid="text-last-updated">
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
