import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  sendPasswordResetEmail,
  updatePassword,
  GoogleAuthProvider,
  signInWithRedirect,
  getRedirectResult,
  updateProfile,
  User
} from "firebase/auth";
import { auth } from "./firebase";
import { createOrMergeUser } from "./users"; // Firebase user document service

export async function signUp(email: string, password: string) {
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  const user = userCredential.user;
  
  // Create user document in Firestore
  await createOrMergeUser(user.uid, {
    uid: user.uid,
    email: user.email!,
    name: "",
    phone: ""
  });
  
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
  const provider = new GoogleAuthProvider();
  // Add scopes for better user info
  provider.addScope('profile');
  provider.addScope('email');
  
  try {
    await signInWithRedirect(auth, provider);
  } catch (error) {
    console.error("Google sign-in error:", error);
    throw error;
  }
}

export async function handleGoogleRedirect() {
  try {
    console.log("Checking for Google redirect result...");
    const result = await getRedirectResult(auth);
    if (result) {
      console.log("Google redirect result found:", result.user.email);
      const user = result.user;
      
      // Create or update user document in Firestore
      await createOrMergeUser(user.uid, {
        uid: user.uid,
        email: user.email!,
        name: user.displayName || "",
        phone: ""
      });
      
      console.log("User document created/updated successfully");
      return user;
    } else {
      console.log("No redirect result found");
    }
  } catch (error) {
    console.error("Error handling Google redirect:", error);
    throw error;
  }
  return null;
}

export async function updateUserDisplayName(user: User, displayName: string) {
  await updateProfile(user, { displayName });
}
