import { useState, useEffect } from "react";
import { User, onAuthStateChanged } from "firebase/auth";
import { auth } from "../services/firebase";
import { handleGoogleRedirect } from "../services/auth";

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    
    // First check for existing auth state
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!mounted) return;
      
      if (user) {
        // User is already signed in
        setUser(user);
        setLoading(false);
      } else {
        // Check for Google redirect result
        try {
          const redirectUser = await handleGoogleRedirect();
          if (redirectUser && mounted) {
            // The onAuthStateChanged will fire again with the user
            return;
          }
        } catch (error) {
          console.error("Redirect handling error:", error);
        }
        
        if (mounted) {
          setUser(null);
          setLoading(false);
        }
      }
    });

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, []);

  return { user, loading };
}
