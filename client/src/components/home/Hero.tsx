import { motion } from "framer-motion";
import { t } from "../../i18n";

interface HeroProps {
  displayName: string;
  isLoggedIn: boolean;
  avatar: string;
}

export default function Hero({ displayName, isLoggedIn, avatar }: HeroProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="text-center mb-8"
    >
      {/* Avatar */}
      <div className="w-20 h-20 bg-gradient-to-br from-indigo-600 to-indigo-700 rounded-full mx-auto mb-6 flex items-center justify-center">
        <span className="text-2xl font-semibold text-white">
          {avatar}
        </span>
      </div>

      {/* Títulos */}
      <h1 className="text-xl md:text-2xl font-semibold text-neutral-900 dark:text-neutral-100 mb-2">
        {isLoggedIn ? `${t.homeHello}, ${displayName} 👋` : `${t.homeWelcome} 👋`}
      </h1>
      <p className="text-sm text-neutral-600 dark:text-neutral-300">
        {isLoggedIn ? t.homeSubtitleLogged : t.homeSubtitleGuest}
      </p>
    </motion.div>
  );
}