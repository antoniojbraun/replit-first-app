import { forwardRef } from "react";
import { cn } from "@/lib/utils";

interface FormTextAreaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

const FormTextArea = forwardRef<HTMLTextAreaElement, FormTextAreaProps>(
  ({ label, error, className = "", id, ...props }, ref) => {
    const textareaId = id || (label ? label.toLowerCase().replace(/\s+/g, "-") : undefined);

    return (
      <div className={cn("space-y-2", error && "is-invalid")}>
        {label && (
          <label htmlFor={textareaId} className="block text-sm font-medium text-[rgb(var(--text))]">
            {label}
          </label>
        )}
        <textarea
          id={textareaId}
          ref={ref}
          className={cn(
            "form-textarea px-4 py-3 min-h-[100px] resize-y", // classe base vem do @layer
            error && "is-invalid",
            className
          )}
          {...props}
        />
        {error && (
          <p className="text-sm text-red-500" data-testid={`error-${textareaId}`}>
            {error}
          </p>
        )}
      </div>
    );
  }
);

FormTextArea.displayName = "FormTextArea";

export default FormTextArea;