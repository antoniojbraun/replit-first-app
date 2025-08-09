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
          className="block text-sm font-medium text-[rgb(var(--text))]"
        >
          {label}
        </label>
        <div className="relative">
          <Lock className="absolute left-3 top-3 h-5 w-5 text-[rgb(var(--text-muted))]" />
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
            className={`form-input pl-10 pr-12 py-3 ${error ? 'is-invalid' : ''}`}
            placeholder={placeholder}
            data-testid="input-password"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            disabled={disabled}
            className="absolute right-3 top-3 h-5 w-5 text-[rgb(var(--text-muted))] hover:text-[rgb(var(--brand))] transition-colors focus:outline-none focus:text-[rgb(var(--brand))] disabled:opacity-60 disabled:cursor-not-allowed"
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