import { forwardRef } from "react";
import { cn } from "@/lib/utils";

interface FormInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  iconLeft?: React.ReactNode;
}

const FormInput = forwardRef<HTMLInputElement, FormInputProps>(
  ({ label, error, iconLeft, className = "", id, ...props }, ref) => {
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, "-") : undefined);

    return (
      <div className={cn("space-y-2", error && "is-invalid")}>
        {label && (
          <label htmlFor={inputId} className="block text-sm font-medium text-[rgb(var(--text))]">
            {label}
          </label>
        )}
        <div className="field relative">
          {iconLeft && (
            <span className="field-icon absolute inset-y-0 left-3 flex items-center pointer-events-none">
              {iconLeft}
            </span>
          )}
          <input
            id={inputId}
            ref={ref}
            className={cn(
              "form-input",
              iconLeft ? "pl-10 pr-4 py-3" : "px-4 py-3", // espaço pro ícone à esquerda
              error && "is-invalid",
              className
            )}
            {...props}
          />
        </div>
        {error && (
          <p className="text-sm text-red-500" data-testid={`error-${inputId}`}>
            {error}
          </p>
        )}
      </div>
    );
  }
);

FormInput.displayName = "FormInput";

export default FormInput;
