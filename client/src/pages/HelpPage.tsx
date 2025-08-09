import { HelpCircle } from "lucide-react";
import { t } from "../i18n";

export default function HelpPage() {
  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-900 p-4 pb-20">
      <div className="max-w-md mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl mx-auto mb-4 flex items-center justify-center">
            <HelpCircle className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-neutral-900 dark:text-neutral-100 mb-2">
            {t.helpTitle}
          </h1>
          <p className="text-neutral-600 dark:text-neutral-400">
            {t.helpText}
          </p>
        </div>
      </div>
    </div>
  );
}