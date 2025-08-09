import { useState, useRef, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { signIn, signInWithGoogle, sendPasswordReset } from "../services/auth";
import { mapAuthErrorToMessage } from "../utils/authErrors";
import AuthCard from "../components/auth/AuthCard";
import EmailInput from "../components/auth/EmailInput";
import PasswordInput from "../components/auth/PasswordInput";
import SubmitButton from "../components/auth/SubmitButton";
import GoogleButton from "../components/auth/GoogleButton";
import FormError from "../components/auth/FormError";
import { Shield } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

// Textos em português brasileiro
const ptBR = {
  title: 'Entrar',
  subtitle: 'Acesse sua conta para continuar',
  email: 'E-mail',
  password: 'Senha',
  show: 'Mostrar',
  hide: 'Ocultar',
  signIn: 'Entrar',
  signInWithGoogle: 'Entrar com Google',
  forgotPassword: 'Esqueci minha senha',
  createAccount: 'Criar conta',
  genericError: 'Não foi possível entrar. Tente novamente.',
  invalidEmail: 'E-mail inválido.',
  wrongCredentials: 'E-mail ou senha incorretos.',
  tooManyRequests: 'Muitas tentativas. Tente novamente mais tarde.',
  successMessage: 'Entrando...',
  passwordResetSent: 'E-mail de redefinição enviado!',
  passwordResetError: 'Erro ao enviar e-mail. Tente novamente.',
} as const;

export default function LoginPage() {
  const [, setLocation] = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [generalError, setGeneralError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const { toast } = useToast();
  const emailRef = useRef<HTMLInputElement>(null);

  // Foco inicial no campo e-mail
  useEffect(() => {
    if (emailRef.current) {
      emailRef.current.focus();
    }
  }, []);

  // Validação básica no cliente
  const validateForm = () => {
    const errors: Record<string, string> = {};
    
    if (!email.trim()) {
      errors.email = 'E-mail é obrigatório.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = 'E-mail inválido.';
    }
    
    if (!password.trim()) {
      errors.password = 'Senha é obrigatória.';
    }
    
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validação no cliente
    if (!validateForm()) {
      return;
    }
    
    setLoading(true);
    setGeneralError("");
    setFieldErrors({});

    try {
      await signIn(email, password);
      
      // Feedback de sucesso
      setSuccess(true);
      toast({
        title: "Bem-vindo de volta!",
        description: "Login realizado com sucesso.",
      });
      
      // Breve delay antes do redirect
      setTimeout(() => {
        setLocation("/profile");
      }, 300);
      
    } catch (error: any) {
      console.error("Login error:", error);
      const errorMessage = mapAuthErrorToMessage(error.code);
      setGeneralError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setGoogleLoading(true);
    setGeneralError("");
    
    try {
      await signInWithGoogle();
      
      // Feedback de sucesso
      toast({
        title: "Bem-vindo!",
        description: "Login com Google realizado com sucesso.",
      });
      
      setLocation("/profile");
      
    } catch (error: any) {
      console.error("Google sign in error:", error?.code, error?.message);
      const errorMessage = mapAuthErrorToMessage(error.code);
      setGeneralError(errorMessage);
    } finally {
      setGoogleLoading(false);
    }
  };

  const handlePasswordReset = async () => {
    if (!email.trim()) {
      setGeneralError("Digite seu e-mail primeiro.");
      return;
    }
    
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setGeneralError("Digite um e-mail válido.");
      return;
    }

    setResetLoading(true);
    setGeneralError("");
    
    try {
      await sendPasswordReset(email);
      toast({
        title: ptBR.passwordResetSent,
        description: "Verifique sua caixa de entrada para redefinir a senha.",
      });
    } catch (error: any) {
      console.error("Password reset error:", error);
      const errorMessage = mapAuthErrorToMessage(error.code);
      setGeneralError(errorMessage);
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <AuthCard>
      {/* Header com logo */}
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-gradient-to-br from-indigo-600 to-indigo-700 rounded-2xl mx-auto mb-6 flex items-center justify-center">
          <Shield className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-2xl font-bold text-neutral-900 dark:text-neutral-100 mb-2">
          {ptBR.title}
        </h1>
        <p className="text-neutral-600 dark:text-neutral-400">
          {ptBR.subtitle}
        </p>
      </div>

      {/* Erro geral */}
      <FormError message={generalError} />

      {/* Formulário */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <EmailInput
          ref={emailRef}
          label={ptBR.email}
          value={email}
          onChange={setEmail}
          error={fieldErrors.email}
          disabled={loading || googleLoading}
        />

        <PasswordInput
          label={ptBR.password}
          value={password}
          onChange={setPassword}
          error={fieldErrors.password}
          disabled={loading || googleLoading}
          showLabel={ptBR.show}
          hideLabel={ptBR.hide}
        />

        {/* Link "Esqueci minha senha" */}
        <div className="text-right">
          <button
            type="button"
            onClick={handlePasswordReset}
            disabled={resetLoading || loading || googleLoading}
            className="text-sm text-indigo-600 dark:text-indigo-400 hover:underline focus:outline-none focus:underline disabled:opacity-60 disabled:cursor-not-allowed"
            data-testid="button-forgot-password"
          >
            {resetLoading ? "Enviando..." : ptBR.forgotPassword}
          </button>
        </div>

        {/* Botão Entrar */}
        <SubmitButton
          loading={loading}
          success={success}
          disabled={googleLoading}
        >
          {success ? ptBR.successMessage : ptBR.signIn}
        </SubmitButton>

        {/* Divisor */}
        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-neutral-300 dark:border-neutral-700"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-3 bg-white dark:bg-neutral-800 text-neutral-500 dark:text-neutral-400">
              ou
            </span>
          </div>
        </div>
      </form>

      {/* Botão Google */}
      <GoogleButton
        loading={googleLoading}
        disabled={loading}
        onClick={handleGoogleSignIn}
      >
        {ptBR.signInWithGoogle}
      </GoogleButton>

      {/* Link "Criar conta" */}
      <div className="text-center mt-6">
        <p className="text-sm text-neutral-600 dark:text-neutral-400">
          Não tem uma conta?{" "}
          <Link 
            href="/signup" 
            className="text-indigo-600 dark:text-indigo-400 hover:underline font-medium focus:outline-none focus:underline"
            data-testid="link-signup"
          >
            {ptBR.createAccount}
          </Link>
        </p>
      </div>
    </AuthCard>
  );
}
