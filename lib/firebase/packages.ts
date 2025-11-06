import { collection, query, where, getDocs, doc, getDoc, Timestamp } from 'firebase/firestore';
import { db } from './config';
import { Package } from '../types/chat';

// Convert Firestore timestamp to Date
function timestampToDate(timestamp: Timestamp | Date): Date {
  if (timestamp instanceof Timestamp) {
    return timestamp.toDate();
  }
  return timestamp;
}

// Get all active packages
export async function getAllPackages(): Promise<Package[]> {
  try {
    const packagesRef = collection(db, 'packages');
    const q = query(packagesRef, where('status', '==', 'active'));
    const snapshot = await getDocs(q);

    return snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        name: data.name,
        category: data.category,
        tier: data.tier,
        description: data.description,
        cost: data.cost,
        service_type: data.service_type,
        status: data.status,
        order: data.order,
        created_at: timestampToDate(data.created_at),
        updated_at: timestampToDate(data.updated_at),
      };
    });
  } catch (error) {
    console.error('Error getting packages:', error);
    throw error;
  }
}

// Get packages by category
export async function getPackagesByCategory(category: string): Promise<Package[]> {
  try {
    const packagesRef = collection(db, 'packages');
    const q = query(
      packagesRef,
      where('status', '==', 'active'),
      where('category', '==', category)
    );
    const snapshot = await getDocs(q);

    return snapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        name: data.name,
        category: data.category,
        tier: data.tier,
        description: data.description,
        cost: data.cost,
        service_type: data.service_type,
        status: data.status,
        order: data.order,
        created_at: timestampToDate(data.created_at),
        updated_at: timestampToDate(data.updated_at),
      };
    });
  } catch (error) {
    console.error('Error getting packages by category:', error);
    throw error;
  }
}

// Get single package by ID
export async function getPackageById(packageId: string): Promise<Package | null> {
  try {
    const packageRef = doc(db, 'packages', packageId);
    const packageSnap = await getDoc(packageRef);

    if (!packageSnap.exists()) {
      return null;
    }

    const data = packageSnap.data();
    return {
      id: packageSnap.id,
      name: data.name,
      category: data.category,
      tier: data.tier,
      description: data.description,
      cost: data.cost,
      service_type: data.service_type,
      status: data.status,
      order: data.order,
      created_at: timestampToDate(data.created_at),
      updated_at: timestampToDate(data.updated_at),
    };
  } catch (error) {
    console.error('Error getting package by ID:', error);
    throw error;
  }
}
