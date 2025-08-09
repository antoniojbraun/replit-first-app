import { useState, useEffect } from "react";
import { User, onAuthStateChanged } from "firebase/auth";
import { auth } from "../services/firebase";
import { handleGoogleRedirect } from "../services/auth";

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    
    // Handle Google redirect first
    const handleRedirectAndAuth = async () => {
      try {
        await handleGoogleRedirect();
      } catch (error) {
        console.error("Redirect handling error:", error);
      }
    };
    
    handleRedirectAndAuth();
    
    // Set up auth state listener
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (mounted) {
        console.log("Auth state changed:", user ? "User logged in" : "No user");
        setUser(user);
        setLoading(false);
      }
    });

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, []);

  return { user, loading };
}
