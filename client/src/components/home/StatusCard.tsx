import { motion } from "framer-motion";
import { CheckCircle, AlertCircle, User, Mail, Clock } from "lucide-react";

interface StatusCardProps {
  profileComplete: boolean;
  email: string;
  lastUpdated: string;
}

const ptBR = {
  email: 'E-mail',
  profileStatus: 'Status do Perfil',
  profileComplete: 'Perfil completo',
  profileIncomplete: 'Perfil incompleto',
  lastUpdated: 'Última atualização',
};

export default function StatusCard({ profileComplete, email, lastUpdated }: StatusCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2, ease: "easeOut" }}
      className="rounded-2xl bg-white dark:bg-neutral-800 shadow-lg p-6 md:p-8 space-y-6"
    >
      {/* Status do Perfil */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <User className="h-5 w-5 text-neutral-600 dark:text-neutral-400" />
          <span className="text-sm font-medium text-neutral-900 dark:text-neutral-100">
            {ptBR.profileStatus}
          </span>
        </div>
        <div 
          className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium ${
            profileComplete 
              ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
              : 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300'
          }`}
          aria-live="polite"
          data-testid={profileComplete ? "status-complete" : "status-incomplete"}
        >
          {profileComplete ? (
            <CheckCircle className="h-3 w-3" />
          ) : (
            <AlertCircle className="h-3 w-3" />
          )}
          {profileComplete ? ptBR.profileComplete : ptBR.profileIncomplete}
        </div>
      </div>

      {/* E-mail */}
      <div className="flex items-start space-x-3">
        <Mail className="h-5 w-5 text-neutral-600 dark:text-neutral-400 mt-0.5" />
        <div className="flex-1">
          <p className="text-sm font-medium text-neutral-900 dark:text-neutral-100 mb-1">
            {ptBR.email}
          </p>
          <p className="text-sm text-neutral-600 dark:text-neutral-400" data-testid="user-email">
            {email}
          </p>
        </div>
      </div>

      {/* Última atualização */}
      <div className="flex items-start space-x-3">
        <Clock className="h-5 w-5 text-neutral-600 dark:text-neutral-400 mt-0.5" />
        <div className="flex-1">
          <p className="text-sm font-medium text-neutral-900 dark:text-neutral-100 mb-1">
            {ptBR.lastUpdated}
          </p>
          <p className="text-sm text-neutral-600 dark:text-neutral-400" data-testid="last-updated">
            {lastUpdated}
          </p>
        </div>
      </div>
    </motion.div>
  );
}