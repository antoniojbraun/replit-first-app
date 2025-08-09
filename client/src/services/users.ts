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

export async function createOrMergeUser(uid: string, data: CreateUserData): Promise<void> {
  const docRef = doc(db, "users", uid);
  const docSnap = await getDoc(docRef);
  
  if (!docSnap.exists()) {
    // Create new user document
    await setDoc(docRef, {
      ...data,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } else {
    // Update existing user with any new data
    const existingData = docSnap.data();
    const updateData: any = {
      updatedAt: serverTimestamp(),
    };
    
    if (data.name && data.name !== existingData.name) {
      updateData.name = data.name;
    }
    
    await updateDoc(docRef, updateData);
  }
}

export async function updateUser(uid: string, data: UpdateUserData): Promise<void> {
  const docRef = doc(db, "users", uid);
  await updateDoc(docRef, {
    ...data,
    updatedAt: serverTimestamp(),
  });
}
