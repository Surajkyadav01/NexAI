import { initializeApp } from "firebase/app";
import {
  initializeFirestore,
  collection,
  doc,
  setDoc,
  deleteDoc,
  query,
  where,
  onSnapshot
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

// Initialize Firestore with long-polling fallback for robust iframe/container connectivity
export const db = firebaseConfig.firestoreDatabaseId
  ? initializeFirestore(app, { experimentalAutoDetectLongPolling: true }, firebaseConfig.firestoreDatabaseId)
  : initializeFirestore(app, { experimentalAutoDetectLongPolling: true });

// Get persistent user ID for browser session history
export function getOrCreateUserId(): string {
  let uid = localStorage.getItem("nexai_user_id");
  if (!uid) {
    uid = "usr_" + Math.random().toString(36).substring(2, 11) + "_" + Date.now();
    localStorage.setItem("nexai_user_id", uid);
  }
  return uid;
}

const COLLECTION_NAME = "conversations";

// Helper to strip undefined values recursively for Firestore compatibility
function sanitizeForFirestore<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj));
}

// Save or Update Conversation in Firestore
export async function saveConversationToFirestore(conversation: Conversation): Promise<void> {
  try {
    if (!conversation || !conversation.id) return;
    const userId = conversation.userId || getOrCreateUserId();
    const docRef = doc(db, COLLECTION_NAME, conversation.id);
    
    // Filter out temporary UI state flags like 'isThinking' from messages before saving
    const sanitizedMessages = (conversation.messages || []).map((msg) => {
      const { isThinking, ...rest } = msg;
      return rest;
    });

    const cleanedData = sanitizeForFirestore({
      ...conversation,
      userId,
      messages: sanitizedMessages,
      updatedAt: new Date().toISOString()
    });
    
    await setDoc(docRef, cleanedData, { merge: true });
  } catch (error) {
    console.error("Error saving conversation to Firestore:", error);
  }
}

// Delete Conversation permanently from Firestore
export async function deleteConversationFromFirestore(id: string): Promise<void> {
  try {
    if (!id) return;
    const docRef = doc(db, COLLECTION_NAME, id);
    await deleteDoc(docRef);
  } catch (error) {
    console.error("Error deleting conversation from Firestore:", error);
  }
}

// Real-time listener for user's conversations from Firestore
export function subscribeToConversations(
  userId: string,
  onUpdate: (conversations: Conversation[]) => void
) {
  try {
    if (!userId) return () => {};
    const q = query(
      collection(db, COLLECTION_NAME),
      where("userId", "==", userId)
    );

    return onSnapshot(
      q,
      (snapshot) => {
        const convs: Conversation[] = [];
        snapshot.forEach((doc) => {
          convs.push(doc.data() as Conversation);
        });

        // Sort by updatedAt desc
        convs.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
        onUpdate(convs);
      },
      (err) => {
        // Handle transient connection issues or permission errors gracefully
        if (err.code === 'unavailable') {
          console.warn("Firestore connection transiently offline, retrying automatically...");
        } else {
          console.error("Firestore snapshot error:", err);
        }
      }
    );
  } catch (error) {
    console.error("Error setting up Firestore subscription:", error);
    return () => {};
  }
}
