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
  inputSchema: z.object({
    query: z.string().describe('The search query describing what the user is looking for'),
    category: z.string().optional().describe('Optional category filter (e.g., "freelance-fractional", "ai-assistants", "tool-implementation")'),
  }),
  execute: async ({ query, category }) => {
    try {
      console.log('[searchPackages] RAG Query:', { query, category, vectorStoreId: VECTOR_STORE_ID });

      // Use OpenAI Vector Store for RAG-powered search
      if (VECTOR_STORE_ID) {
        try {
          // Create a temporary thread for vector search
          const thread = await openaiClient.beta.threads.create();

          // Construct search query
          const searchQuery = category
            ? `Find service packages in the "${category}" category that match: ${query}. Return a structured list with: package name, description, category, and pricing/tier information.`
            : `Find service packages that match: ${query}. Return a structured list with: package name, description, category, and pricing/tier information.`;

          // Add query message
          await openaiClient.beta.threads.messages.create(thread.id, {
            role: 'user',
            content: searchQuery,
          });

          // Create a temporary assistant with file_search enabled
          const assistant = await openaiClient.beta.assistants.create({
            model: 'gpt-4o-mini',
            instructions: 'You are a service package search assistant. Extract relevant service packages from the knowledge base and return them in a clear, structured format. Include: name, description, category, and price/tier if available.',
            tools: [{ type: 'file_search' }],
            tool_resources: {
              file_search: {
                vector_store_ids: [VECTOR_STORE_ID],
              },
            },
          });

          console.log('[searchPackages] Created assistant:', assistant.id);

          // Run the assistant with vector search
          const run = await openaiClient.beta.threads.runs.createAndPoll(thread.id, {
            assistant_id: assistant.id,
          });

          console.log('[searchPackages] Run status:', run.status);

          if (run.status === 'completed') {
            // Retrieve assistant's response
            const messages = await openaiClient.beta.threads.messages.list(thread.id);
            const assistantMessage = messages.data.find(m => m.role === 'assistant');

            if (assistantMessage?.content[0]?.type === 'text') {
              const responseText = assistantMessage.content[0].text.value;
              console.log('[searchPackages] Vector Store response:', responseText);

              // Parse the LLM response to extract structured packages
              // The LLM should return packages in a structured format
              const packages = parsePackagesFromResponse(responseText, category);

              // Clean up: delete temporary assistant
              await openaiClient.beta.assistants.delete(assistant.id);

              if (packages.length > 0) {
                console.log('[searchPackages] Found', packages.length, 'packages via RAG');
                return { packages };
              }
            }
          }

          // Clean up assistant even if run failed
          await openaiClient.beta.assistants.delete(assistant.id).catch(console.error);

        } catch (vectorError) {
          console.error('[searchPackages] Vector Store error:', vectorError);
        }
      } else {
        console.warn('[searchPackages] OPENAI_VECTOR_STORE_ID not configured');
      }

      // Fallback: Return sample packages if Vector Store is not available or query fails
      console.log('[searchPackages] Using fallback sample data');
      const samplePackages = [
        {
          id: 'sample-1',
          name: 'AI-Powered Customer Support Assistant',
          description: 'Automated customer support using AI to handle common queries and escalate complex issues',
          category: 'ai-assistants',
        },
        {
          id: 'sample-2',
          name: 'Fractional CTO Services',
          description: 'Part-time technical leadership to guide your technology strategy and development team',
          category: 'freelance-fractional',
        },
        {
          id: 'sample-3',
          name: 'Custom Analytics Dashboard',
          description: 'Build and deploy custom analytics dashboards tailored to your business metrics',
          category: 'tool-implementation',
        },
      ];

      // Filter by category if provided
      const filtered = category
        ? samplePackages.filter(pkg => pkg.category === category)
        : samplePackages;

      return {
        packages: filtered.length > 0 ? filtered : samplePackages.slice(0, 2),
      };
    } catch (error) {
      console.error('[searchPackages] Error:', error);
      return { packages: [] };
    }
  },
});

/**
 * Parse packages from LLM response text
 * Attempts to extract structured package information
 */
function parsePackagesFromResponse(responseText: string, categoryFilter?: string): Array<{
  id: string;
  name: string;
  description: string;
  category: string;
}> {
  const packages: Array<{ id: string; name: string; description: string; category: string }> = [];

  try {
    // Try to extract structured data from the response
    // Look for common patterns like:
    // 1. Package Name: ... Description: ... Category: ...
    // 2. Numbered lists
    // 3. Bullet points with package info

    // Simple pattern matching (can be improved with more sophisticated parsing)
    const lines = responseText.split('\n');
    let currentPackage: any = null;

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) continue;

      // Look for package names (often start with numbers, bullets, or bold markers)
      const nameMatch = trimmed.match(/^(?:\d+\.|[-*]|\*\*)\s*(.+?)(?:\*\*)?(?:\s*[-:]\s*(.+))?$/);

      if (nameMatch) {
        if (currentPackage && currentPackage.name) {
          packages.push({
            id: `pkg-${Date.now()}-${packages.length}`,
            name: currentPackage.name,
            description: currentPackage.description || currentPackage.name,
            category: currentPackage.category || categoryFilter || 'general',
          });
        }

        currentPackage = {
          name: nameMatch[1].trim(),
          description: nameMatch[2]?.trim() || '',
          category: categoryFilter || detectCategory(nameMatch[1]),
        };
      } else if (currentPackage && trimmed.length > 20) {
        // Continuation of description
        currentPackage.description += (currentPackage.description ? ' ' : '') + trimmed;
      }
    }

    // Add last package
    if (currentPackage && currentPackage.name) {
      packages.push({
        id: `pkg-${Date.now()}-${packages.length}`,
        name: currentPackage.name,
        description: currentPackage.description || currentPackage.name,
        category: currentPackage.category || categoryFilter || 'general',
      });
    }

    console.log('[parsePackagesFromResponse] Parsed', packages.length, 'packages');
  } catch (parseError) {
    console.error('[parsePackagesFromResponse] Parse error:', parseError);
  }

  return packages;
}

/**
 * Detect category from package name
 */
function detectCategory(name: string): string {
  const lower = name.toLowerCase();

  if (lower.includes('ai') || lower.includes('assistant') || lower.includes('bot') || lower.includes('automation')) {
    return 'ai-assistants';
  }
  if (lower.includes('fractional') || lower.includes('freelance') || lower.includes('cto') || lower.includes('consultant')) {
    return 'freelance-fractional';
  }
  if (lower.includes('dashboard') || lower.includes('tool') || lower.includes('implementation') || lower.includes('integration')) {
    return 'tool-implementation';
  }

  return 'general';
}

/**
 * Tool: showContactForm
 *
 * Signals the frontend to display the contact form for requesting quotes.
 */
export const showContactForm = tool({
  description: 'Show the contact form when the user wants to request a quote, get in touch, or submit a request for services. Use this after showing package recommendations.',
  inputSchema: z.object({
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
  inputSchema: z.object({
    requestId: z.string().optional().describe('Specific request ID to check. If not provided, returns all recent requests.'),
  }),
  execute: async ({ requestId }) => {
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
  inputSchema: z.object({
    serviceIds: z.array(z.string()).describe('Array of selected service/package IDs'),
    contactName: z.string().describe('User full name'),
    contactEmail: z.string().describe('User email address'),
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
    const quotationRequestsRef = adminDb.collection('users').doc(userId).collection('quotation_requests');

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
    console.log('[executeCreateQuotationRequest] Starting with:', { userId, params });

    const { serviceIds, contactName, contactEmail, contactPhone, message } = params;

    if (!userId || !Array.isArray(serviceIds) || serviceIds.length === 0 || !contactEmail) {
      const errorMsg = `Missing required fields: userId=${!!userId}, serviceIds=${serviceIds?.length || 0}, contactEmail=${!!contactEmail}`;
      console.error('[executeCreateQuotationRequest] Validation failed:', errorMsg);
      throw new Error('userId, serviceIds[], and contactEmail are required');
    }

    const docData = {
      service_ids: serviceIds,
      contact_name: contactName,
      contact_email: contactEmail,
      contact_phone: contactPhone || '',
      message: message || '',
      status: 'pending',
      created_at: new Date(),
      updated_at: new Date(),
    };

    console.log('[executeCreateQuotationRequest] Attempting to write to Firestore:', docData);

    const ref = await adminDb.collection('users').doc(userId).collection('quotation_requests').add(docData);

    console.log('[executeCreateQuotationRequest] Successfully created document:', ref.id);
    console.log('[executeCreateQuotationRequest] Document path: users/' + userId + '/quotation_requests/' + ref.id);

    return { id: ref.id, status: 'pending' };
  } catch (error) {
    console.error('[executeCreateQuotationRequest] Error:', error);
    if (error instanceof Error) {
      console.error('[executeCreateQuotationRequest] Error message:', error.message);
      console.error('[executeCreateQuotationRequest] Error stack:', error.stack);
    }
    throw new Error('Failed to create quotation request');
  }
}
