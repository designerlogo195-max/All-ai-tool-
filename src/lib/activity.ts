import { collection, addDoc, getDocs, query, orderBy, limit, deleteDoc, doc } from "firebase/firestore";
import { db } from "./firebase";
import { UserActivity, SavedDocument } from "../types";

export async function logUserActivity(
  userId: string,
  action: string,
  tool: string,
  details?: string
): Promise<void> {
  try {
    const colRef = collection(db, "users", userId, "activities");
    await addDoc(colRef, {
      action,
      tool,
      details: details || "",
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    console.error("Failed to log activity:", err);
  }
}

export async function getUserActivities(userId: string): Promise<UserActivity[]> {
  try {
    const colRef = collection(db, "users", userId, "activities");
    const q = query(colRef, orderBy("timestamp", "desc"), limit(15));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((docSnap) => ({
      id: docSnap.id,
      ...docSnap.data(),
    })) as UserActivity[];
  } catch (err) {
    console.error("Failed to fetch user activities:", err);
    return [];
  }
}

export async function saveUserDocument(
  userId: string,
  title: string,
  toolId: string,
  content: string
): Promise<string | null> {
  try {
    const colRef = collection(db, "users", userId, "saved_documents");
    const docRef = await addDoc(colRef, {
      title,
      toolId,
      content,
      createdAt: new Date().toISOString(),
    });
    await logUserActivity(userId, "Saved Document", toolId, title);
    return docRef.id;
  } catch (err) {
    console.error("Failed to save document:", err);
    return null;
  }
}

export async function getUserSavedDocuments(userId: string): Promise<SavedDocument[]> {
  try {
    const colRef = collection(db, "users", userId, "saved_documents");
    const q = query(colRef, orderBy("createdAt", "desc"));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((docSnap) => ({
      id: docSnap.id,
      ...docSnap.data(),
    })) as SavedDocument[];
  } catch (err) {
    console.error("Failed to fetch saved documents:", err);
    return [];
  }
}

export async function deleteUserDocument(userId: string, docId: string): Promise<boolean> {
  try {
    const docRef = doc(db, "users", userId, "saved_documents", docId);
    await deleteDoc(docRef);
    return true;
  } catch (err) {
    console.error("Failed to delete document:", err);
    return false;
  }
}
