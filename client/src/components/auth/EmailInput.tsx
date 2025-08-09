import { forwardRef } from "react";

interface EmailInputProps {
  value: string;
  onChange: (value: string) => void;
  error?: string;
  disabled?: boolean;
  label: string;
}

const EmailInput = forwardRef<HTMLInputElement, EmailInputProps>(
  ({ value, onChange, error, disabled, label }, ref) => {
    const inputId = "email-input";
    const errorId = `${inputId}-error`;

    return (
      <div className="space-y-2">
        <label 
          htmlFor={inputId}
          className="block text-sm font-medium text-[rgb(var(--text))]"
        >
          {label}
        </label>
        <input
          ref={ref}
          id={inputId}
          type="email"
          autoComplete="email"
          inputMode="email"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          aria-invalid={!!error}
          aria-describedby={error ? errorId : undefined}
          className={`form-input px-4 py-3 ${error ? 'is-invalid' : ''}`}
          placeholder="seu@email.com"
          data-testid="input-email"
        />
        {error && (
          <p id={errorId} className="mt-2 text-sm text-red-600 dark:text-red-400" role="alert">
            {error}
          </p>
        )}
      </div>
    );
  }
);

EmailInput.displayName = "EmailInput";

export default EmailInput;