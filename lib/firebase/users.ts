import { doc, getDoc, setDoc, updateDoc, serverTimestamp, Timestamp } from 'firebase/firestore';
import { db } from './config';
import { UserProfile } from './auth-context';

// Convert Firestore timestamp to Date
function timestampToDate(timestamp: Timestamp | Date): Date {
  if (timestamp instanceof Timestamp) {
    return timestamp.toDate();
  }
  return timestamp;
}

// Get user profile
export async function getUserProfile(userId: string): Promise<UserProfile | null> {
  try {
    const userRef = doc(db, 'users', userId);
    const userSnap = await getDoc(userRef);

    if (!userSnap.exists()) {
      return null;
    }

    const data = userSnap.data();
    return {
      id: userSnap.id,
      email: data.email,
      role: data.role,
      company: data.company,
      name: data.name,
      phone: data.phone,
      created_at: timestampToDate(data.created_at),
      updated_at: timestampToDate(data.updated_at),
    };
  } catch (error) {
    console.error('Error getting user profile:', error);
    throw error;
  }
}

// Create user profile
export async function createUserProfile(
  userId: string,
  email: string,
  role: string,
  company: string,
  name?: string,
  phone?: string
): Promise<UserProfile> {
  try {
    const userRef = doc(db, 'users', userId);

    const profileData = {
      email,
      role,
      company,
      ...(name && { name }),
      ...(phone && { phone }),
      created_at: serverTimestamp(),
      updated_at: serverTimestamp(),
    };

    await setDoc(userRef, profileData);

    return {
      id: userId,
      email,
      role,
      company,
      name,
      phone,
      created_at: new Date(),
      updated_at: new Date(),
    };
  } catch (error) {
    console.error('Error creating user profile:', error);
    throw error;
  }
}

// Update user profile
export async function updateUserProfile(
  userId: string,
  updates: Partial<Pick<UserProfile, 'name' | 'phone' | 'role' | 'company'>>
): Promise<void> {
  try {
    const userRef = doc(db, 'users', userId);
    
    await updateDoc(userRef, {
      ...updates,
      updated_at: serverTimestamp(),
    });
  } catch (error) {
    console.error('Error updating user profile:', error);
    throw error;
  }
}
