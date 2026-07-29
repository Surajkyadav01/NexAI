import { initializeApp } from "firebase/app";
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  deleteDoc,
  query,
  where,
  onSnapshot,
  getDocFromServer
} from "firebase/firestore";
import firebaseConfig from "../../firebase-applet-config.json";
import { Conversation } from "../types";

// Initialize Firebase App
const app = initializeApp({
  apiKey: firebaseConfig.apiKey,
  authDomain: firebaseConfig.authDomain,
  projectId: firebaseConfig.projectId,
  storageBucket: firebaseConfig.storageBucket,
  messagingSenderId: firebaseConfig.messagingSenderId,
  appId: firebaseConfig.appId,
});

// Initialize Firestore
export const db = firebaseConfig.firestoreDatabaseId
  ? getFirestore(app, firebaseConfig.firestoreDatabaseId)
  : getFirestore(app);

const COLLECTION_NAME = "conversations";

// Validate Connection to Firestore on startup without hanging or throwing 10s warnings
export async function testFirestoreConnection(): Promise<boolean> {
  try {
    const timeoutPromise = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error("Firestore connection test timeout")), 3000)
    );
    await Promise.race([
      getDocFromServer(doc(db, "test", "connection")),
      timeoutPromise
    ]);
    return true;
  } catch (error) {
    // Graceful offline fallback - Firestore offline cache handles data seamlessly
    return false;
  }
}

// Get or create persistent user ID for browser session history
export function getOrCreateUserId(): string {
  let uid = localStorage.getItem("nexai_user_id");
  if (!uid) {
    uid = "usr_" + Math.random().toString(36).substring(2, 11) + "_" + Date.now();
    localStorage.setItem("nexai_user_id", uid);
  }
  return uid;
}

// Helper to strip undefined values recursively for Firestore compatibility
function sanitizeForFirestore<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj));
}

// Save or Update Conversation in Firebase Firestore for the specific user
export async function saveConversationToFirestore(conversation: Conversation): Promise<void> {
  if (!conversation || !conversation.id) return;

  const userId = conversation.userId || getOrCreateUserId();

  // Filter out temporary UI state flags like 'isThinking' from messages before saving
  const sanitizedMessages = (conversation.messages || []).map((msg) => {
    const { isThinking, ...rest } = msg;
    return rest;
  });

  const updatedConv: Conversation = {
    ...conversation,
    userId,
    messages: sanitizedMessages,
    updatedAt: conversation.updatedAt || new Date().toISOString()
  };

  try {
    const docRef = doc(db, COLLECTION_NAME, updatedConv.id);
    const cleanedData = sanitizeForFirestore(updatedConv);
    await setDoc(docRef, cleanedData, { merge: true });
  } catch (error) {
    console.error("Firestore save error:", error);
  }
}

// Delete Conversation permanently from Firebase Firestore
export async function deleteConversationFromFirestore(id: string): Promise<void> {
  if (!id) return;

  try {
    const docRef = doc(db, COLLECTION_NAME, id);
    await deleteDoc(docRef);
  } catch (error) {
    console.error("Error deleting conversation from Firestore:", error);
  }
}

// Real-time listener for user-specific conversations directly from Firebase Firestore
export function subscribeToConversations(
  userId: string,
  onUpdate: (conversations: Conversation[]) => void
) {
  if (!userId) return () => {};

  try {
    // Only fetch conversations belonging to this specific user ID
    const q = query(
      collection(db, COLLECTION_NAME),
      where("userId", "==", userId)
    );

    return onSnapshot(
      q,
      (snapshot) => {
        const remoteConvs: Conversation[] = [];
        snapshot.forEach((docSnap) => {
          const data = docSnap.data() as Conversation;
          if (data && data.id) {
            remoteConvs.push(data);
          }
        });

        // Sort by updatedAt descending (newest first)
        remoteConvs.sort(
          (a, b) => new Date(b.updatedAt || 0).getTime() - new Date(a.updatedAt || 0).getTime()
        );

        onUpdate(remoteConvs);
      },
      (err) => {
        console.error("Firestore real-time subscription error:", err);
      }
    );
  } catch (error) {
    console.error("Error setting up Firestore subscription:", error);
    return () => {};
  }
}
