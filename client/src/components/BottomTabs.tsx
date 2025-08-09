import { Link, useLocation } from "wouter";
import { Home, User, HelpCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { t } from "../i18n";

const tabs = [
  { path: "/", label: t.tabHome, icon: Home },
  { path: "/profile", label: t.tabProfile, icon: User },
  { path: "/help", label: t.tabHelp, icon: HelpCircle },
];

export default function BottomTabs() {
  const [location] = useLocation();

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-[rgb(var(--card-bg))] border-t border-[rgb(var(--border-color))] h-16 flex items-center justify-around safe-area-pb-4 z-50">
      {tabs.map(({ path, label, icon: Icon }) => {
        const isActive = location === path;
        
        return (
          <Link key={path} href={path}>
            <div
              className={cn(
                "flex flex-col items-center space-y-1 py-2 px-3 rounded-lg tab-transition",
                isActive 
                  ? "text-[rgb(var(--brand))]" 
                  : "text-[rgb(var(--text-muted))] hover:text-[rgb(var(--text))]"
              )}
              data-testid={`tab-${label.toLowerCase()}`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-xs font-medium">{label}</span>
            </div>
          </Link>
        );
      })}
    </nav>
  );
}
