import { useState } from "react";
import { Link, useLocation } from "wouter";
import { signUp, signInWithGoogle } from "../services/auth";
import { UserPlus } from "lucide-react";
import FormInput from "../components/FormInput";
import Button from "../components/Button";
import { useToast } from "@/hooks/use-toast";
import { t } from "../i18n";
import { mapAuthErrorToMessage } from "../utils/mapAuthError";

export default function SignupPage() {
  const [, setLocation] = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const { toast } = useToast();

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (password.length < 6) {
      newErrors.password = t.fieldPasswordMin;
    }

    if (password !== confirmPassword) {
      newErrors.confirmPassword = t.fieldPasswordMin;
    }

    if (!acceptTerms) {
      newErrors.terms = t.fieldRequired;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setErrors({});

    try {
      await signUp(email, password);
      toast({
        title: t.signupSuccess,
        description: t.homeWelcome,
      });
      setLocation("/profile");
    } catch (error: any) {
      console.error("Signup error:", error);
      const errorMessage = mapAuthErrorToMessage(error.code);
      
      toast({
        title: t.signupGenericError,
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignUp = async () => {
    try {
      await signInWithGoogle();
      toast({
        title: t.homeWelcome,
        description: "Conta criada com sucesso usando o Google.",
      });
      setLocation("/profile");
    } catch (error: any) {
      console.error("Google sign up error:", error?.code, error?.message);
      let errorMessage = "Failed to sign up with Google. Please try again.";
      
      if (error.code === "auth/unauthorized-domain") {
        errorMessage = "Domínio não autorizado. Verifique as configurações do Firebase.";
      } else if (error.code === "auth/popup-blocked") {
        errorMessage = "Pop-up bloqueado. Permita pop-ups e tente novamente.";
      } else if (error.code === "auth/popup-closed-by-user") {
        errorMessage = "Cadastro cancelado.";
      }
      
      toast({
        title: "Erro no cadastro com Google",
        description: errorMessage,
        variant: "destructive",
      });
    }
  };

  return (
    <div className="p-6">
      <div className="max-w-md mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-primary to-primary/80 rounded-2xl mx-auto mb-4 flex items-center justify-center">
            <UserPlus className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-semibold text-gray-900 mb-2">Create account</h1>
          <p className="text-gray-600">Join us and secure your data</p>
        </div>

        {/* Signup Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <FormInput
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            required
            error={errors.email}
            data-testid="input-signup-email"
          />

          <FormInput
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Create a password"
            required
            minLength={6}
            error={errors.password}
            data-testid="input-signup-password"
          />
          {!errors.password && (
            <p className="text-sm text-gray-500 -mt-1">At least 6 characters</p>
          )}

          <FormInput
            label="Confirm Password"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Confirm your password"
            required
            error={errors.confirmPassword}
            data-testid="input-confirm-password"
          />

          {/* Terms & Conditions */}
          <div className="flex items-start space-x-3">
            <input
              type="checkbox"
              id="terms"
              checked={acceptTerms}
              onChange={(e) => setAcceptTerms(e.target.checked)}
              className="mt-1 w-4 h-4 text-primary border-gray-300 rounded focus:ring-primary"
              required
              data-testid="checkbox-terms"
            />
            <label htmlFor="terms" className="text-sm text-gray-600">
              I agree to the{" "}
              <a href="#terms" className="text-primary hover:text-primary/80">
                Terms of Service
              </a>{" "}
              and{" "}
              <a href="#privacy" className="text-primary hover:text-primary/80">
                Privacy Policy
              </a>
            </label>
          </div>
          {errors.terms && (
            <p className="text-sm text-red-600" data-testid="error-terms">
              {errors.terms}
            </p>
          )}

          {/* Submit Button */}
          <Button
            type="submit"
            loading={loading}
            className="w-full"
            data-testid="button-create-account"
          >
            {loading ? "Creating account..." : "Create Account"}
          </Button>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-gray-50 text-gray-500">Or continue with</span>
            </div>
          </div>

          {/* Google Sign Up */}
          <Button
            type="button"
            variant="outline"
            onClick={handleGoogleSignUp}
            className="w-full"
            data-testid="button-google-signup"
          >
            <svg className="w-5 h-5 mr-3" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Continue with Google
          </Button>
        </form>

        {/* Sign In Link */}
        <div className="text-center mt-6">
          <p className="text-sm text-gray-600">
            Already have an account?{" "}
            <Link href="/login" className="text-primary hover:text-primary/80 font-medium">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
