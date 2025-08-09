import { forwardRef, useState } from "react";
import { Lock, Eye, EyeOff } from "lucide-react";

interface PasswordInputProps {
  value: string;
  onChange: (value: string) => void;
  error?: string;
  disabled?: boolean;
  label: string;
  showLabel: string;
  hideLabel: string;
  placeholder?: string;
}

const PasswordInput = forwardRef<HTMLInputElement, PasswordInputProps>(
  ({ value, onChange, error, disabled, label, showLabel, hideLabel, placeholder = "••••••••" }, ref) => {
    const [showPassword, setShowPassword] = useState(false);
    const inputId = "password-input";
    const errorId = `${inputId}-error`;

    return (
      <div className="space-y-2">
        <label 
          htmlFor={inputId}
          className="block text-sm font-medium text-neutral-900 dark:text-neutral-100"
        >
          {label}
        </label>
        <div className="relative">
          <Lock className="absolute left-3 top-3 h-5 w-5 text-neutral-400" />
          <input
            ref={ref}
            id={inputId}
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            disabled={disabled}
            aria-invalid={!!error}
            aria-describedby={error ? errorId : undefined}
            className="w-full rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 pl-10 pr-12 py-3 text-sm text-neutral-900 dark:text-neutral-100 placeholder-neutral-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-60 disabled:cursor-not-allowed"
            placeholder={placeholder}
            data-testid="input-password"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            disabled={disabled}
            className="absolute right-3 top-3 h-5 w-5 text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300 focus:outline-none focus:text-indigo-500 disabled:opacity-60 disabled:cursor-not-allowed"
            aria-label={showPassword ? hideLabel : showLabel}
            data-testid="button-toggle-password"
          >
            {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
          </button>
        </div>
        {error && (
          <p id={errorId} className="mt-2 text-sm text-red-600 dark:text-red-400" role="alert">
            {error}
          </p>
        )}
      </div>
    );
  }
);

PasswordInput.displayName = "PasswordInput";

export default PasswordInput;