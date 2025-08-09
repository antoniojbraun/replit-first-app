import { motion } from "framer-motion";
import { Link } from "wouter";

const ptBR = {
  signIn: 'Entrar',
  signUp: 'Criar conta',
  helpText: 'Você pode usar e-mail/senha ou Google.',
};

export default function GuestCTA() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1, ease: "easeOut" }}
      className="max-w-xl m-auto rounded-2xl bg-white dark:bg-neutral-800 shadow-lg p-6 md:p-6"
    >
      <div className="flex flex-col space-y-4">
        <Link href="/login">
          <button 
            className="w-full rounded-xl py-4 px-6 font-medium bg-indigo-600 hover:bg-indigo-700 text-white transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 dark:focus:ring-offset-neutral-800"
            data-testid="button-signin"
          >
            {ptBR.signIn}
          </button>
        </Link>
        
        <Link href="/signup">
          <button 
            className="w-full rounded-xl py-4 px-6 font-medium border border-neutral-300 dark:border-neutral-700 bg-transparent hover:bg-neutral-50 dark:hover:bg-neutral-700 text-neutral-900 dark:text-neutral-100 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 dark:focus:ring-offset-neutral-800"
            data-testid="button-signup"
          >
            {ptBR.signUp}
          </button>
        </Link>
        
        <p className="text-xs text-center text-neutral-500 dark:text-neutral-400">
          {ptBR.helpText}
        </p>
      </div>
    </motion.div>
  );
}