import { motion } from "framer-motion";
import { Link } from "wouter";
import { User, Edit, HelpCircle, LogOut } from "lucide-react";
import { signOutUser } from "../../services/auth";
import { useToast } from "@/hooks/use-toast";

const ptBR = {
  viewProfile: 'Ver Perfil',
  editProfile: 'Editar Perfil',
  help: 'Ajuda',
  signOut: 'Sair',
  signOutSuccess: 'Desconectado com sucesso',
  signOutError: 'Erro ao desconectar',
};

export default function QuickActions() {
  const { toast } = useToast();

  const handleSignOut = async () => {
    try {
      await signOutUser();
      toast({
        title: ptBR.signOutSuccess,
        description: "Você foi desconectado da sua conta.",
      });
    } catch (error) {
      console.error("Sign out error:", error);
      toast({
        title: ptBR.signOutError,
        description: "Tente novamente.",
        variant: "destructive",
      });
    }
  };

  const actions = [
    {
      icon: User,
      label: ptBR.viewProfile,
      href: "/profile",
      testId: "action-view-profile"
    },
    {
      icon: Edit,
      label: ptBR.editProfile,
      href: "/profile",
      testId: "action-edit-profile"
    },
    {
      icon: HelpCircle,
      label: ptBR.help,
      href: "/help",
      testId: "action-help"
    },
    {
      icon: LogOut,
      label: ptBR.signOut,
      onClick: handleSignOut,
      testId: "action-signout"
    }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3, ease: "easeOut" }}
      className="rounded-2xl bg-white dark:bg-neutral-800 shadow-lg p-4 md:p-6"
    >
      <h2 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100 mb-4">
        Ações Rápidas
      </h2>
      
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {actions.map((action, index) => {
          const Icon = action.icon;
          
          if (action.onClick) {
            return (
              <button
                key={index}
                onClick={action.onClick}
                className="flex flex-col items-center justify-center p-6 rounded-xl border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-700 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 dark:focus:ring-offset-neutral-800 min-h-[100px]"
                data-testid={action.testId}
              >
                <Icon className="h-6 w-6 text-neutral-600 dark:text-neutral-400 mb-3" />
                <span className="text-sm font-medium text-neutral-900 dark:text-neutral-100 text-center">
                  {action.label}
                </span>
              </button>
            );
          }

          return (
            <Link key={index} href={action.href!}>
              <button 
                className="flex flex-col items-center justify-center p-6 rounded-xl border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-700 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 dark:focus:ring-offset-neutral-800 w-full min-h-[100px]"
                data-testid={action.testId}
              >
                <Icon className="h-6 w-6 text-neutral-600 dark:text-neutral-400 mb-3" />
                <span className="text-sm font-medium text-neutral-900 dark:text-neutral-100 text-center">
                  {action.label}
                </span>
              </button>
            </Link>
          );
        })}
      </div>
    </motion.div>
  );
}