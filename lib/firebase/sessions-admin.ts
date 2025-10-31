import { adminDb } from './admin';
import { Message } from '../types/chat';

/**
 * Server-side session operations using Firebase Admin SDK
 * Use these functions in API routes only
 */

// Update session messages (keep last 50) - Admin version
export async function updateSessionMessagesAdmin(
  userId: string,
  messages: Message[]
): Promise<void> {
  try {
    const sessionRef = adminDb
      .collection('users')
      .doc(userId)
      .collection('session')
      .doc('current');

    // Keep only last 50 messages
    const limitedMessages = messages.slice(-50);

    await sessionRef.update({
      messages: limitedMessages,
      updated_at: new Date(),
    });
  } catch (error) {
    console.error('Error updating session messages (admin):', error);
    throw error;
  }
}

// Get or create session - Admin version
export async function getOrCreateSessionAdmin(userId: string) {
  try {
    const sessionRef = adminDb
      .collection('users')
      .doc(userId)
      .collection('session')
      .doc('current');

    const sessionSnap = await sessionRef.get();

    if (!sessionSnap.exists) {
      // Create new session
      const sessionData = {
        user_id: userId,
        messages: [],
        selected_service_ids: [],
        quotation_request_ids: [],
        created_at: new Date(),
        updated_at: new Date(),
      };

      await sessionRef.set(sessionData);
      return sessionData;
    }

    return sessionSnap.data();
  } catch (error) {
    console.error('Error getting/creating session (admin):', error);
    throw error;
  }
}
