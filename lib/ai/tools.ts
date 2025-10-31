import { adminDb } from '@/lib/firebase/admin';

/**
 * Tool: searchPackages
 *
 * Searches for service packages based on query and optional category.
 * The AI should use this when the user wants to see specific service recommendations.
 *
 * Note: The file_search tool will automatically search the Vector Store for context.
 * This tool is specifically for returning structured package data to display as cards.
 */
export async function searchPackages(params: {
  query: string;
  category?: string;
}): Promise<{ packages: Array<{ id: string; name: string; description: string; category: string }> }> {
  try {
    // TODO: Implement actual package search logic
    // For now, return mock data based on category or query keywords
    // In a full implementation, you might:
    // 1. Query Firestore if services are stored there
    // 2. Use OpenAI embeddings to search
    // 3. Return results from Vector Store metadata

    console.log('searchPackages called with:', params);

    // Mock response for now
    return {
      packages: [
        {
          id: 'pkg-1',
          name: 'Sample Package',
          description: 'This is a sample package based on your query',
          category: params.category || 'general',
        },
      ],
    };
  } catch (error) {
    console.error('Error in searchPackages:', error);
    return { packages: [] };
  }
}

/**
 * Tool: showContactForm
 *
 * Signals the frontend to display the contact form for requesting quotes.
 * The AI should call this when the user wants to submit a quotation request.
 */
export async function showContactForm(): Promise<{ show: boolean }> {
  return { show: true };
}

/**
 * Tool: getRequestStatus
 *
 * Retrieves the status of a quotation request from Firestore.
 * If no requestId is provided, returns all requests for the user.
 */
export async function getRequestStatus(params: {
  userId: string;
  requestId?: string;
}): Promise<{ requests: Array<{ id: string; status: string; created_at: string }> }> {
  try {
    const { userId, requestId } = params;

    // Query Firestore for quotation requests
    const quotationRequestsRef = adminDb.collection('quotation_requests');

    if (requestId) {
      // Get specific request
      const doc = await quotationRequestsRef.doc(requestId).get();
      if (!doc.exists) {
        return { requests: [] };
      }

      const data = doc.data();
      return {
        requests: [
          {
            id: doc.id,
            status: data?.status || 'unknown',
            created_at: data?.created_at?.toDate?.()?.toISOString?.() || '',
          },
        ],
      };
    } else {
      // Get all requests for user
      const snapshot = await quotationRequestsRef
        .where('user_id', '==', userId)
        .orderBy('created_at', 'desc')
        .limit(10)
        .get();

      const requests = snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          status: data.status || 'unknown',
          created_at: data.created_at?.toDate?.()?.toISOString?.() || '',
        };
      });

      return { requests };
    }
  } catch (error) {
    console.error('Error in getRequestStatus:', error);
    return { requests: [] };
  }
}

/**
 * Tool: createQuotationRequest
 *
 * Creates a new quotation request in Firestore for the current user.
 */
export async function createQuotationRequest(params: {
  userId: string;
  serviceIds: string[];
  contact: { name?: string; email: string; phone?: string };
  message?: string;
}): Promise<{ id: string; status: string }> {
  try {
    const { userId, serviceIds, contact, message } = params;
    console.log('[createQuotationRequest] Called with:', { userId, serviceIds, contact, message });
    
    if (!userId || !Array.isArray(serviceIds) || serviceIds.length === 0 || !contact?.email) {
      console.error('[createQuotationRequest] Validation failed:', { userId, serviceIds, contact });
      return Promise.reject(new Error('userId, serviceIds[], and contact.email are required'));
    }

    console.log('[createQuotationRequest] Creating document in Firestore...');
    const ref = await adminDb.collection('quotation_requests').add({
      user_id: userId,
      service_ids: serviceIds,
      contact_name: contact.name || '',
      contact_email: contact.email,
      contact_phone: contact.phone || '',
      message: message || '',
      status: 'pending',
      created_at: new Date(),
      updated_at: new Date(),
    });

    console.log('[createQuotationRequest] Successfully created document:', ref.id);
    return { id: ref.id, status: 'pending' };
  } catch (error) {
    console.error('Error in createQuotationRequest:', error);
    return Promise.reject(new Error('Failed to create request'));
  }
}
