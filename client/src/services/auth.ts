import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  sendPasswordResetEmail,
  updatePassword,
  signInWithPopup,
  updateProfile,
  User
} from "firebase/auth";
import { auth, googleProvider } from "./firebase";
import { ensureUserDocOnSignUp } from "./users";

export async function signUp(email: string, password: string) {
  console.log('[signUp] Iniciando cadastro com email:', email);
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  const user = userCredential.user;
  
  console.log('[signUp] Criado usuário:', user.uid, 'Email salvo:', user.email);
  
  // Create user document in Firestore ONLY on signup
  await ensureUserDocOnSignUp(user.uid, user.email!);
  
  return user;
}

export async function signIn(email: string, password: string) {
  const userCredential = await signInWithEmailAndPassword(auth, email, password);
  return userCredential.user;
}

export async function signOutUser() {
  await signOut(auth);
}

export async function sendPasswordReset(email: string) {
  await sendPasswordResetEmail(auth, email);
}

export async function updateUserPassword(newPassword: string) {
  if (!auth.currentUser) {
    throw new Error("No authenticated user");
  }
  await updatePassword(auth.currentUser, newPassword);
}

export async function signInWithGoogle() {
  try {
    // Configure provider
    googleProvider.addScope('profile');
    googleProvider.addScope('email');
    googleProvider.setCustomParameters({
      prompt: 'select_account'
    });
    
    const result = await signInWithPopup(auth, googleProvider);
    const user = result.user;
    
    console.log('[signInWithGoogle] Usuario autenticado:', user.uid, 'Email from Google:', user.email);
    
    // Only ensure doc exists on first Google signup - DON'T overwrite existing data
    await ensureUserDocOnSignUp(user.uid, user.email!);
    
    return user;
  } catch (error: any) {
    console.error("Google sign-in error:", error?.code, error?.message);
    throw error;
  }
}

export async function updateUserDisplayName(user: User, displayName: string) {
  await updateProfile(user, { displayName });
}
