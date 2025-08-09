import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";

const ptBR = {
  emptyStateTitle: 'Nada por aqui ainda',
  emptyStateDesc: 'Em breve teremos mais recursos.',
};

export default function EmptyState() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.4, ease: "easeOut" }}
      className="rounded-2xl bg-white dark:bg-neutral-800 shadow-lg p-6 md:p-8"
    >
      <div className="text-center">
        <div className="w-16 h-16 bg-gradient-to-br from-purple-600 to-purple-700 rounded-full mx-auto mb-6 flex items-center justify-center">
          <Sparkles className="h-7 w-7 text-white" />
        </div>
        <h3 className="text-lg font-semibold text-neutral-900 dark:text-neutral-100 mb-3">
          {ptBR.emptyStateTitle}
        </h3>
        <p className="text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
          {ptBR.emptyStateDesc}
        </p>
      </div>
    </motion.div>
  );
}