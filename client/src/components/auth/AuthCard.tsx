import { ReactNode } from "react";
import { motion } from "framer-motion";

interface AuthCardProps {
  children: ReactNode;
}

export default function AuthCard({ children }: AuthCardProps) {
  return (
    <div className="min-h-screen grid place-items-center px-4 bg-[rgb(var(--bg))]">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="w-full max-w-md rounded-2xl bg-[rgb(var(--card-bg))] shadow-[0_8px_24px_var(--shadow-color)] p-6 md:p-8"
      >
        {children}
      </motion.div>
    </div>
  );
}