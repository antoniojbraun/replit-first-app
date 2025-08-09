import { useState, useEffect } from "react";
import { X, AlertTriangle, Eye, EyeOff } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { useDeleteAccount } from "../hooks/useDeleteAccount";
import Button from "./Button";
import FormInput from "./FormInput";
import { t } from "../i18n";

interface DeleteAccountModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function DeleteAccountModal({ isOpen, onClose }: DeleteAccountModalProps) {
  const { user } = useAuth();
  const { deleteAccount, loading, reauthenticating } = useDeleteAccount();

  // Step 1 states
  const [step, setStep] = useState(1);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [confirmationEmail, setConfirmationEmail] = useState("");
  const [countdown, setCountdown] = useState(5);

  // Step 2 states (reauth)
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Errors
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Reset modal state when opening/closing
  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setAgreedToTerms(false);
      setConfirmationEmail("");
      setCountdown(5);
      setPassword("");
      setShowPassword(false);
      setErrors({});
    }
  }, [isOpen]);

  // Countdown timer
  useEffect(() => {
    if (isOpen && step === 1 && countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [isOpen, step, countdown]);

  if (!isOpen) return null;

  const userEmail = user?.email || "";
  const isEmailValid = confirmationEmail.trim().toLowerCase() === userEmail.toLowerCase();
  const canContinueStep1 = agreedToTerms && isEmailValid && countdown === 0;

  // Check if user has password provider
  const hasPasswordProvider = user?.providerData.some(p => p.providerId === 'password') || false;

  const handleStep1Continue = () => {
    const newErrors: Record<string, string> = {};

    if (!agreedToTerms) {
      newErrors.terms = t.fieldRequired;
    }

    if (!isEmailValid) {
      newErrors.email = 'E-mail não confere. Digite exatamente seu e-mail.';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    setStep(2);
  };

  const handleFinalDelete = async () => {
    const newErrors: Record<string, string> = {};

    if (hasPasswordProvider && !password.trim()) {
      newErrors.password = t.fieldRequired;
      setErrors(newErrors);
      return;
    }

    setErrors({});

    try {
      await deleteAccount(hasPasswordProvider ? password : undefined);
      onClose();
    } catch (error) {
      // Error handling is done in the hook with toasts
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-neutral-800 rounded-2xl shadow-xl max-w-md w-full p-6 relative max-h-[90vh] overflow-y-auto">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 hover:bg-neutral-100 dark:hover:bg-neutral-700 rounded-lg"
          disabled={loading}
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center space-x-3 mb-6">
          <div className="w-12 h-12 bg-red-100 dark:bg-red-900/30 rounded-xl flex items-center justify-center">
            <AlertTriangle className="w-6 h-6 text-red-600 dark:text-red-400" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-neutral-900 dark:text-neutral-100">
              {t.deleteAccountTitle}
            </h2>
            <p className="text-sm text-neutral-600 dark:text-neutral-400">
              Etapa {step} de 2
            </p>
          </div>
        </div>

        {/* Step 1: Confirmation */}
        {step === 1 && (
          <div className="space-y-4">
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4">
              <p className="text-red-800 dark:text-red-200 text-sm">
                {t.deleteAccountWarning}
              </p>
            </div>

            {/* Checkbox */}
            <div className="flex items-start space-x-3">
              <input
                type="checkbox"
                id="agree-terms"
                checked={agreedToTerms}
                onChange={(e) => setAgreedToTerms(e.target.checked)}
                className="mt-1 w-4 h-4 text-red-600 border-neutral-300 rounded focus:ring-red-500"
                disabled={loading}
              />
              <label htmlFor="agree-terms" className="text-sm text-neutral-700 dark:text-neutral-300">
                {t.deleteAccountConfirm}
              </label>
            </div>
            {errors.terms && (
              <p className="text-red-600 text-sm">{errors.terms}</p>
            )}

            {/* Email confirmation */}
            <div>
              <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                {t.deleteAccountEmailPrompt}
              </label>
              <FormInput
                label=""
                type="email"
                value={confirmationEmail}
                onChange={(e) => setConfirmationEmail(e.target.value)}
                placeholder={userEmail}
                disabled={loading}
                error={errors.email}
              />
            </div>

            {/* Action buttons */}
            <div className="flex space-x-3 pt-4">
              <Button
                variant="outline"
                onClick={onClose}
                disabled={loading}
                className="flex-1"
              >
                {t.deleteAccountCancel}
              </Button>
              <Button
                onClick={handleStep1Continue}
                disabled={!canContinueStep1 || loading}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white"
              >
                {countdown > 0 ? `${t.deleteAccountContinue} (${countdown}s)` : t.deleteAccountContinue}
              </Button>
            </div>
          </div>
        )}

        {/* Step 2: Reauth */}
        {step === 2 && (
          <div className="space-y-4">
            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-4">
              <p className="text-blue-800 dark:text-blue-200 text-sm">
                Para sua segurança, confirme sua identidade antes de prosseguir.
              </p>
            </div>

            {/* Password reauth */}
            {hasPasswordProvider && (
              <div>
                <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-2">
                  {t.deleteAccountPassword}
                </label>
                <div className="relative">
                  <FormInput
                    label=""
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Sua senha atual"
                    disabled={loading}
                    error={errors.password}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-3 text-neutral-400 hover:text-neutral-600"
                    disabled={loading}
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>
            )}

            {/* Action buttons */}
            <div className="flex space-x-3 pt-4">
              <Button
                variant="outline"
                onClick={() => setStep(1)}
                disabled={loading}
                className="flex-1"
              >
                Voltar
              </Button>
              <Button
                onClick={handleFinalDelete}
                disabled={loading || reauthenticating}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white"
                loading={loading || reauthenticating}
              >
                {hasPasswordProvider ? t.deleteAccount : t.deleteAccountGoogleConfirm}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}