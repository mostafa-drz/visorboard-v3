import { doc, getDoc, setDoc, updateDoc, serverTimestamp, Timestamp } from 'firebase/firestore';
import { db } from './config';
import { SearchSession } from '../types/session';
import { Message } from '../types/chat';

// Convert Firestore timestamp to Date
function timestampToDate(timestamp: Timestamp | Date): Date {
  if (timestamp instanceof Timestamp) {
    return timestamp.toDate();
  }
  return timestamp;
}

// Get user's session (single document per user)
export async function getUserSession(userId: string): Promise<SearchSession | null> {
  try {
    const sessionRef = doc(db, 'users', userId, 'session', 'current');
    const sessionSnap = await getDoc(sessionRef);

    if (!sessionSnap.exists()) {
      return null;
    }

    const data = sessionSnap.data();
    return {
      id: sessionSnap.id,
      user_id: userId,
      thread_id: data.thread_id || null,
      messages: data.messages || [],
      selected_service_ids: data.selected_service_ids || [],
      quotation_request_ids: data.quotation_request_ids || [],
      created_at: timestampToDate(data.created_at),
      updated_at: timestampToDate(data.updated_at),
    };
  } catch (error) {
    console.error('Error getting user session:', error);
    throw error;
  }
}

// Create initial session for user
export async function createUserSession(
  userId: string,
  initialMessages: Message[] = [],
  selectedServiceIds: string[] = []
): Promise<SearchSession> {
  try {
    const sessionRef = doc(db, 'users', userId, 'session', 'current');

    const sessionData = {
      user_id: userId,
      thread_id: null,
      messages: initialMessages,
      selected_service_ids: selectedServiceIds,
      quotation_request_ids: [],
      created_at: serverTimestamp(),
      updated_at: serverTimestamp(),
    };

    await setDoc(sessionRef, sessionData);

    return {
      id: 'current',
      ...sessionData,
      thread_id: null,
      created_at: new Date(),
      updated_at: new Date(),
    };
  } catch (error) {
    console.error('Error creating user session:', error);
    throw error;
  }
}

// Update session messages (keep last 50)
export async function updateSessionMessages(
  userId: string,
  messages: Message[]
): Promise<void> {
  try {
    const sessionRef = doc(db, 'users', userId, 'session', 'current');

    // Keep only last 50 messages
    const limitedMessages = messages.slice(-50);

    await updateDoc(sessionRef, {
      messages: limitedMessages,
      updated_at: serverTimestamp(),
    });
  } catch (error) {
    console.error('Error updating session messages:', error);
    throw error;
  }
}

// Update selected service IDs
export async function updateSelectedServices(
  userId: string,
  serviceIds: string[]
): Promise<void> {
  try {
    const sessionRef = doc(db, 'users', userId, 'session', 'current');

    await updateDoc(sessionRef, {
      selected_service_ids: serviceIds,
      updated_at: serverTimestamp(),
    });
  } catch (error) {
    console.error('Error updating selected services:', error);
    throw error;
  }
}

// Update thread ID (for OpenAI Assistants API)
export async function updateThreadId(
  userId: string,
  threadId: string
): Promise<void> {
  try {
    const sessionRef = doc(db, 'users', userId, 'session', 'current');

    await updateDoc(sessionRef, {
      thread_id: threadId,
      updated_at: serverTimestamp(),
    });
  } catch (error) {
    console.error('Error updating thread ID:', error);
    throw error;
  }
}
