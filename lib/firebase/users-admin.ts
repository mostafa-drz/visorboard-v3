import { adminDb } from './admin';
import { UserProfile } from './auth-context';

/**
 * Server-side user profile operations using Firebase Admin SDK
 * Use these functions in API routes only
 */

/**
 * Get user profile - Admin version
 */
export async function getUserProfileAdmin(userId: string): Promise<UserProfile | null> {
  try {
    const userDoc = await adminDb.collection('users').doc(userId).get();

    if (!userDoc.exists) {
      return null;
    }

    const data = userDoc.data();
    return {
      id: userDoc.id,
      email: data?.email || '',
      role: data?.role || '',
      company: data?.company || '',
      name: data?.name,
      phone: data?.phone,
      created_at: data?.created_at?.toDate() || new Date(),
      updated_at: data?.updated_at?.toDate() || new Date(),
    };
  } catch (error) {
    console.error('Error getting user profile (admin):', error);
    throw error;
  }
}

/**
 * Update user profile - Admin version
 */
export async function updateUserProfileAdmin(
  userId: string,
  updates: Partial<Pick<UserProfile, 'name' | 'phone' | 'role' | 'company'>>
): Promise<void> {
  try {
    const userRef = adminDb.collection('users').doc(userId);
    
    await userRef.update({
      ...updates,
      updated_at: new Date(),
    });
  } catch (error) {
    console.error('Error updating user profile (admin):', error);
    throw error;
  }
}

