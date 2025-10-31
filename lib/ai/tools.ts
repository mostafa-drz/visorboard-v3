import { tool } from 'ai';
import { z } from 'zod';
import { adminDb } from '@/lib/firebase/admin';
import { openai as openaiClient } from '@/lib/ai/openai';
import { VECTOR_STORE_ID } from '@/lib/ai/openai';

/**
 * Tool: searchPackages
 *
 * Searches for service packages based on query and optional category.
 * Uses OpenAI Vector Store to retrieve relevant packages and returns structured data.
 */
export const searchPackages = tool({
  description: 'Search for service packages based on user needs and preferences. Use this when the user asks about services, packages, or solutions. Returns structured package data to display as cards.',
  parameters: z.object({
    query: z.string().describe('The search query describing what the user is looking for'),
    category: z.string().optional().describe('Optional category filter (e.g., "freelance-fractional", "ai-assistants", "tool-implementation")'),
  }),
  execute: async ({ query, category }) => {
    try {
      console.log('searchPackages called with:', { query, category });

      // Use OpenAI Vector Store to search for relevant packages
      if (VECTOR_STORE_ID) {
        try {
          // Create a thread for vector search
          const thread = await openaiClient.beta.threads.create();

          // Add user query to thread
          await openaiClient.beta.threads.messages.create(thread.id, {
            role: 'user',
            content: `Find service packages matching: ${query}${category ? ` in category: ${category}` : ''}`,
          });

          // Run with file_search enabled
          const run = await openaiClient.beta.threads.runs.createAndPoll(thread.id, {
            assistant_id: process.env.OPENAI_ASSISTANT_ID!,
            instructions: 'Extract and return relevant service packages from the knowledge base. Include package name, description, category, and any pricing information available.',
          });

          if (run.status === 'completed') {
            const messages = await openaiClient.beta.threads.messages.list(thread.id);
            const assistantMessage = messages.data.find(m => m.role === 'assistant');

            if (assistantMessage?.content[0]?.type === 'text') {
              // Parse the assistant's response to extract package data
              // For now, return structured mock data - in production, parse the LLM response
              console.log('Vector search result:', assistantMessage.content[0].text.value);
            }
          }
        } catch (vectorError) {
          console.error('Vector search error:', vectorError);
        }
      }

      // TODO: Replace with actual parsing of Vector Store results
      // For now, return mock data based on category or query keywords
      const mockPackages = [
        {
          id: 'pkg-1',
          name: 'AI-Powered Customer Support Assistant',
          description: 'Automated customer support using AI to handle common queries and escalate complex issues',
          category: 'ai-assistants',
        },
        {
          id: 'pkg-2',
          name: 'Fractional CTO Services',
          description: 'Part-time technical leadership to guide your technology strategy and development team',
          category: 'freelance-fractional',
        },
        {
          id: 'pkg-3',
          name: 'Custom Analytics Dashboard',
          description: 'Build and deploy custom analytics dashboards tailored to your business metrics',
          category: 'tool-implementation',
        },
      ];

      // Filter by category if provided
      const filtered = category
        ? mockPackages.filter(pkg => pkg.category === category)
        : mockPackages;

      return {
        packages: filtered.length > 0 ? filtered : mockPackages.slice(0, 2),
      };
    } catch (error) {
      console.error('Error in searchPackages:', error);
      return { packages: [] };
    }
  },
});

/**
 * Tool: showContactForm
 *
 * Signals the frontend to display the contact form for requesting quotes.
 */
export const showContactForm = tool({
  description: 'Show the contact form when the user wants to request a quote, get in touch, or submit a request for services. Use this after showing package recommendations.',
  parameters: z.object({
    preSelectedPackages: z.array(z.string()).optional().describe('Package IDs to pre-select in the form'),
  }),
  execute: async ({ preSelectedPackages }) => {
    console.log('showContactForm called with:', { preSelectedPackages });
    return {
      show: true,
      preSelectedPackages: preSelectedPackages || [],
    };
  },
});

/**
 * Tool: getRequestStatus
 *
 * Retrieves the status of quotation requests from Firestore.
 */
export const getRequestStatus = tool({
  description: 'Get the status of quotation requests for the current user. Use this when the user asks about their previous requests or quote status.',
  parameters: z.object({
    requestId: z.string().optional().describe('Specific request ID to check. If not provided, returns all recent requests.'),
  }),
  execute: async ({ requestId }, { toolCallId, messages }) => {
    try {
      // Extract userId from the request context (will be injected by API route)
      // For now, we'll handle this in the API route wrapper
      console.log('getRequestStatus called with:', { requestId });

      // This will be populated by the API route with actual userId
      return {
        requests: [],
        note: 'User ID will be injected by API route',
      };
    } catch (error) {
      console.error('Error in getRequestStatus:', error);
      return { requests: [] };
    }
  },
});

/**
 * Tool: createQuotationRequest
 *
 * Creates a new quotation request in Firestore.
 */
export const createQuotationRequest = tool({
  description: 'Create a quotation request for selected services. Use this when the user provides their contact information and confirms they want to request a quote.',
  parameters: z.object({
    serviceIds: z.array(z.string()).describe('Array of selected service/package IDs'),
    contactName: z.string().describe('User full name'),
    contactEmail: z.string().email().describe('User email address'),
    contactPhone: z.string().optional().describe('User phone number (optional)'),
    message: z.string().optional().describe('Additional message or requirements from the user'),
  }),
  execute: async ({ serviceIds, contactName, contactEmail, contactPhone, message }) => {
    try {
      console.log('[createQuotationRequest] Called with:', {
        serviceIds,
        contactName,
        contactEmail,
        contactPhone,
        message
      });

      // userId will be injected by API route
      // For now, return placeholder - actual implementation in API route wrapper
      return {
        id: 'pending',
        status: 'pending',
        note: 'Will be created by API route with userId',
      };
    } catch (error) {
      console.error('Error in createQuotationRequest:', error);
      throw new Error('Failed to create quotation request');
    }
  },
});

/**
 * Helper function to execute getRequestStatus with userId
 * Called from API route with proper authentication context
 */
export async function executeGetRequestStatus(userId: string, requestId?: string) {
  try {
    const quotationRequestsRef = adminDb.collection('quotation_requests');

    if (requestId) {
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
    console.error('Error in executeGetRequestStatus:', error);
    return { requests: [] };
  }
}

/**
 * Helper function to execute createQuotationRequest with userId
 * Called from API route with proper authentication context
 */
export async function executeCreateQuotationRequest(
  userId: string,
  params: {
    serviceIds: string[];
    contactName: string;
    contactEmail: string;
    contactPhone?: string;
    message?: string;
  }
) {
  try {
    const { serviceIds, contactName, contactEmail, contactPhone, message } = params;

    if (!userId || !Array.isArray(serviceIds) || serviceIds.length === 0 || !contactEmail) {
      throw new Error('userId, serviceIds[], and contactEmail are required');
    }

    const ref = await adminDb.collection('quotation_requests').add({
      user_id: userId,
      service_ids: serviceIds,
      contact_name: contactName,
      contact_email: contactEmail,
      contact_phone: contactPhone || '',
      message: message || '',
      status: 'pending',
      created_at: new Date(),
      updated_at: new Date(),
    });

    console.log('[executeCreateQuotationRequest] Successfully created:', ref.id);
    return { id: ref.id, status: 'pending' };
  } catch (error) {
    console.error('Error in executeCreateQuotationRequest:', error);
    throw new Error('Failed to create quotation request');
  }
}
