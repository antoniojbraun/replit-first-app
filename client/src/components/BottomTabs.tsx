import { Link, useLocation } from "wouter";
import { Home, User, HelpCircle } from "lucide-react";
import { cn } from "@/lib/utils";

const tabs = [
  { path: "/", label: "Home", icon: Home },
  { path: "/profile", label: "Profile", icon: User },
  { path: "/help", label: "Help", icon: HelpCircle },
];

export default function BottomTabs() {
  const [location] = useLocation();

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 h-16 flex items-center justify-around safe-area-pb-4 z-50">
      {tabs.map(({ path, label, icon: Icon }) => {
        const isActive = location === path;
        
        return (
          <Link key={path} href={path}>
            <div
              className={cn(
                "flex flex-col items-center space-y-1 py-2 px-3 rounded-lg tab-transition",
                isActive ? "text-primary" : "text-gray-400"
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
