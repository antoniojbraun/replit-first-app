import { doc, onSnapshot } from "firebase/firestore";
import { useEffect, useState } from "react";
import { db } from "../services/firebase";

export function useUserDoc(uid?: string) {
  const [userDoc, setUserDoc] = useState<any>(null);
  const [loading, setLoading] = useState(!!uid);

  useEffect(() => {
    if (!uid) { 
      setUserDoc(null); 
      setLoading(false); 
      return; 
    }
    
    const ref = doc(db, "users", uid);
    console.log('[useUserDoc] subscribe', ref.path);
    
    const unsub = onSnapshot(ref, (snap) => {
      console.log('[useUserDoc] snapshot', snap.exists() ? snap.data() : null);
      setUserDoc(snap.exists() ? snap.data() : null);
      setLoading(false);
    }, (err) => {
      console.error('[useUserDoc] onSnapshot error', err);
      setLoading(false);
    });
    
    return () => unsub();
  }, [uid]);

  return { userDoc, loading };
}