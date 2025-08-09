import { doc, getDoc, setDoc, updateDoc, serverTimestamp } from "firebase/firestore";
import { db } from "./firebase";
import { UserDocument, CreateUserData, UpdateUserData } from "@shared/schema";

export async function getUserDoc(uid: string): Promise<UserDocument | null> {
  const docRef = doc(db, "users", uid);
  const docSnap = await getDoc(docRef);
  
  if (docSnap.exists()) {
    const data = docSnap.data();
    return {
      ...data,
      createdAt: data.createdAt?.toDate() || new Date(),
      updatedAt: data.updatedAt?.toDate() || new Date(),
    } as UserDocument;
  }
  
  return null;
}

// Create doc only on signUp - never overwrite existing data
export async function ensureUserDocOnSignUp(uid: string, email: string): Promise<void> {
  const ref = doc(db, "users", uid);
  console.log('[ensureUserDocOnSignUp] checking', ref.path, 'para email:', email);
  
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    console.log('[ensureUserDocOnSignUp] creating new doc for', uid, 'with email from Firebase Auth:', email);
    
    const userData = {
      uid,
      email, // Using user.email from Firebase Auth, not input
      name: '',
      phone: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    
    await setDoc(ref, userData);
    console.log('[ensureUserDocOnSignUp] Documento criado com sucesso. Email salvo:', email);
    
    // Verificação imediata
    const verification = await getDoc(ref);
    if (verification.exists()) {
      const data = verification.data();
      console.log('[ensureUserDocOnSignUp] Verificação - Email no Firestore:', data.email);
    }
  } else {
    console.log('[ensureUserDocOnSignUp] doc already exists, skipping creation');
  }
}

// Save user profile with merge=true and proper logging
export async function saveUserProfile(uid: string, data: { name?: string; phone?: string }): Promise<any> {
  const ref = doc(db, "users", uid);
  
  console.log('[saveUserProfile] writing to', ref.path, 'data=', data);
  
  try {
    await setDoc(ref, {
      ...data,
      updatedAt: serverTimestamp(),
    }, { merge: true });
    
    // Confirmation read
    const snap = await getDoc(ref);
    console.log('[saveUserProfile] after write, snapshot=', snap.exists() ? snap.data() : null);
    return snap.data();
  } catch (error) {
    console.error('[saveUserProfile] error writing to Firestore:', error);
    throw error;
  }
}

// Legacy function - kept for compatibility but logs usage
export async function updateUser(uid: string, data: UpdateUserData): Promise<void> {
  console.log('[updateUser] DEPRECATED - use saveUserProfile instead');
  return saveUserProfile(uid, data);
}
