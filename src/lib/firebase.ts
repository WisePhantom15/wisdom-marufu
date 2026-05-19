/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  signInWithPopup, 
  GoogleAuthProvider, 
  onAuthStateChanged, 
  User as FirebaseUser,
  signOut
} from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  addDoc, 
  serverTimestamp,
  doc,
  getDocFromServer
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);

// Auth Providers
const googleProvider = new GoogleAuthProvider();
// Add required scopes for Google Forms
googleProvider.addScope('https://www.googleapis.com/auth/forms');

// --- Auth Utils ---

let cachedAccessToken: string | null = null;
let isSigningIn = false;

export const initAuth = (
  onAuthSuccess?: (user: FirebaseUser, token: string) => void,
  onAuthFailure?: () => void
) => {
  return onAuthStateChanged(auth, async (user) => {
    if (user) {
      if (cachedAccessToken) {
        if (onAuthSuccess) onAuthSuccess(user, cachedAccessToken);
      } else if (!isSigningIn) {
        // We don't have the token in memory, 
        // usually happens on refresh. 
        // signInWithPopup is needed again to get the token or 
        // the user needs to interact.
        if (onAuthFailure) onAuthFailure();
      }
    } else {
      cachedAccessToken = null;
      if (onAuthFailure) onAuthFailure();
    }
  });
};

export const googleSignIn = async () => {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, googleProvider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Failed to get access token from Firebase Auth');
    }
    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } catch (error) {
    console.error('Sign in error:', error);
    throw error;
  } finally {
    isSigningIn = false;
  }
};

export const logout = async () => {
  await signOut(auth);
  cachedAccessToken = null;
};

export const getAccessToken = () => cachedAccessToken;

// --- Connection Test ---
async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error("Please check your Firebase configuration.");
    }
  }
}
testConnection();

// --- Firestore Utils ---

export async function submitContactMessage(name: string, email: string, message: string) {
  try {
    const messagesCol = collection(db, 'contact_messages');
    await addDoc(messagesCol, {
      name,
      email,
      message,
      createdAt: serverTimestamp(),
      userId: auth.currentUser?.uid || null
    });
  } catch (error) {
    console.error("Error submitting contact message:", error);
    throw error;
  }
}

// --- Google Forms Functions ---

export interface GoogleForm {
  formId: string;
  info: {
    title: string;
    description?: string;
  };
  responderUri: string;
}

export async function listGoogleForms(accessToken: string): Promise<GoogleForm[]> {
  // Note: The Google Forms API doesn't have a direct "listAllForms" endpoint like Drive.
  // Usually you list files from Drive with a mimeType filter for Forms.
  // But since the user specifically asked for Forms, and we have Forms scope.
  // I'll try to fetch from Drive if possible, or explain.
  // For now, let's assume we search Drive for Forms.
  // We need https://www.googleapis.com/auth/drive.metadata.readonly for listing,
  // but if we only have forms scope, we might be limited.
  // The user metadata only gave forms scope.
  
  const response = await fetch('https://www.googleapis.com/drive/v3/files?q=mimeType="application/vnd.google-apps.form"', {
    headers: { Authorization: `Bearer ${accessToken}` }
  });
  
  if (!response.ok) {
    const err = await response.json();
    console.error("Error listing forms from Drive API:", err);
    throw new Error(err.error?.message || "Failed to list forms");
  }
  
  const data = await response.json();
  return data.files.map((file: any) => ({
    formId: file.id,
    info: { title: file.name },
    responderUri: `https://docs.google.com/forms/d/${file.id}/viewform`
  }));
}

export async function getFormDetails(formId: string, accessToken: string) {
  const response = await fetch(`https://forms.googleapis.com/v1/forms/${formId}`, {
    headers: { Authorization: `Bearer ${accessToken}` }
  });
  
  if (!response.ok) {
    throw new Error("Failed to fetch form details");
  }
  
  return await response.json();
}
