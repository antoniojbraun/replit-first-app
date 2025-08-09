import { useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { useUserDoc } from "../hooks/useUserDoc";
import { signOutUser } from "../services/auth";
import { Link } from "wouter";
import { Lock, User, LogOut, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { t } from "../i18n";

export default function Header() {
  const { user } = useAuth();
  const { userDoc } = useUserDoc(user?.uid);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const { toast } = useToast();

  const handleLogout = async () => {
    try {
      await signOutUser();
      setIsUserMenuOpen(false);
      toast({
        title: t.headerSignedOut,
        description: t.headerSignOutDesc,
      });
    } catch (error) {
      console.error("Logout error:", error);
      toast({
        title: t.headerSignOutError,
        description: t.headerSignOutErrorDesc,
        variant: "destructive",
      });
    }
  };

  const displayName = userDoc?.name || user?.displayName || user?.email?.charAt(0).toUpperCase() || "U";
  const email = user?.email || "";

  return (
    <header className="
      sticky top-0 z-40
      bg-[rgb(var(--card-bg))] dark:bg-[rgb(var(--card-bg))]
      dark:bg-gradient-to-b dark:from-[#0b1020] dark:to-[rgb(var(--card-bg))]
      border-b border-[rgb(var(--border-color))]
      backdrop-blur supports-[backdrop-filter]:bg-white/80 dark:supports-[backdrop-filter]:bg-black/20
      px-4 py-3 flex items-center justify-between
    ">
      <Link href="/">
        <div className="flex items-center space-x-3 cursor-pointer">
          {/* Logo com chip para contraste em dark mode */}
          <div className="inline-flex items-center rounded-md px-2 py-1 dark:bg-white/5">
            <div className="w-8 h-8 bg-[rgb(var(--brand))] rounded-lg flex items-center justify-center">
              <Lock className="w-5 h-5 text-white" />
            </div>
          </div>
          <h1 className="text-lg font-semibold text-[rgb(var(--text))]">SecureApp</h1>
        </div>
      </Link>
      
      {user && (
        <div className="relative">
          <button
            onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
            className="flex items-center space-x-2 p-2 rounded-lg hover:bg-[rgb(var(--muted-bg))]/50 dark:hover:bg-white/5 transition-colors"
            data-testid="user-menu-button"
          >
            <div className="w-8 h-8 bg-gradient-to-br from-[rgb(var(--brand))] to-[rgb(var(--brand))]/80 rounded-full flex items-center justify-center">
              <span className="text-sm font-medium text-white">
                {displayName.charAt(0)}
              </span>
            </div>
            <ChevronDown className="w-4 h-4 text-[rgb(var(--text-muted))] hover:text-[rgb(var(--brand))] transition-colors" />
          </button>
          
          {isUserMenuOpen && (
            <div className="absolute right-0 mt-2 w-56 bg-[rgb(var(--card-bg))] rounded-lg shadow-[0_8px_24px_var(--shadow-color)] border border-[rgb(var(--border-color))] py-2 z-50">
              <div className="px-4 py-3 border-b border-[rgb(var(--border-color))]">
                <p className="text-sm font-medium text-[rgb(var(--text))]" data-testid="user-display-name">
                  {userDoc?.name || user.displayName || "User"}
                </p>
                <p className="text-sm text-[rgb(var(--text-muted))]" data-testid="user-email">
                  {email}
                </p>
              </div>
              <Link href="/profile">
                <div
                  className="flex items-center px-4 py-2 text-sm text-[rgb(var(--text))] hover:bg-[rgb(var(--muted-bg))]/50 dark:hover:bg-white/5 cursor-pointer transition-colors"
                  onClick={() => setIsUserMenuOpen(false)}
                  data-testid="menu-profile"
                >
                  <User className="w-4 h-4 mr-3 text-[rgb(var(--text-muted))]" />
                  Perfil
                </div>
              </Link>
              <button
                onClick={handleLogout}
                className="w-full flex items-center px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                data-testid="menu-logout"
              >
                <LogOut className="w-4 h-4 mr-3" />
                Sair
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
