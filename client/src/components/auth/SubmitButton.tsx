import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";

interface SubmitButtonProps {
  children: string;
  loading: boolean;
  disabled?: boolean;
  success?: boolean;
  onClick?: () => void;
  type?: "button" | "submit";
}

export default function SubmitButton({ 
  children, 
  loading, 
  disabled, 
  success, 
  onClick,
  type = "submit" 
}: SubmitButtonProps) {
  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={loading || disabled}
      aria-busy={loading}
      className={`w-full rounded-xl py-3 font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-[rgb(var(--brand))] focus:ring-offset-2 focus:ring-offset-[rgb(var(--card-bg))] disabled:opacity-60 disabled:cursor-not-allowed ${
        success
          ? "bg-green-600 hover:bg-green-700 text-white"
          : "bg-[rgb(var(--brand))] hover:opacity-90 text-white"
      }`}
      whileTap={{ scale: 0.98 }}
      data-testid="button-submit"
    >
      <div className="flex items-center justify-center space-x-2">
        {loading && <Loader2 className="h-4 w-4 animate-spin" />}
        <span>{children}</span>
      </div>
    </motion.button>
  );
}