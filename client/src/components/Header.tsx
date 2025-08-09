import { useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { useUserDoc } from "../hooks/useUserDoc";
import { signOutUser } from "../services/auth";
import { Link } from "wouter";
import { Lock, User, LogOut, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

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
        title: "Signed out successfully",
        description: "You have been logged out of your account.",
      });
    } catch (error) {
      console.error("Logout error:", error);
      toast({
        title: "Error",
        description: "Failed to sign out. Please try again.",
        variant: "destructive",
      });
    }
  };

  const displayName = userDoc?.name || user?.displayName || user?.email?.charAt(0).toUpperCase() || "U";
  const email = user?.email || "";

  return (
    <header className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between ">
      <Link href="/">
        <div className="flex items-center space-x-3 cursor-pointer">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <Lock className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-lg font-semibold text-gray-900">SecureApp</h1>
        </div>
      </Link>
      
      {user && (
        <div className="relative">
          <button
            onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
            className="flex items-center space-x-2 p-2 rounded-lg hover:bg-gray-100 transition-colors"
            data-testid="user-menu-button"
          >
            <div className="w-8 h-8 bg-gradient-to-br from-primary to-primary/80 rounded-full flex items-center justify-center">
              <span className="text-sm font-medium text-white">
                {displayName.charAt(0)}
              </span>
            </div>
            <ChevronDown className="w-4 h-4 text-gray-600" />
          </button>
          
          {isUserMenuOpen && (
            <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-50">
              <div className="px-4 py-3 border-b border-gray-100">
                <p className="text-sm font-medium text-gray-900" data-testid="user-display-name">
                  {userDoc?.name || user.displayName || "User"}
                </p>
                <p className="text-sm text-gray-500" data-testid="user-email">
                  {email}
                </p>
              </div>
              <Link href="/profile">
                <div
                  className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 cursor-pointer"
                  onClick={() => setIsUserMenuOpen(false)}
                  data-testid="menu-profile"
                >
                  <User className="w-4 h-4 mr-3" />
                  Profile
                </div>
              </Link>
              <button
                onClick={handleLogout}
                className="w-full flex items-center px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                data-testid="menu-logout"
              >
                <LogOut className="w-4 h-4 mr-3" />
                Sign Out
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
