import { tool } from 'ai';
import { z } from 'zod';
import { adminDb } from '@/lib/firebase/admin';
import { openai as openaiClient } from '@/lib/ai/openai';
import { VECTOR_STORE_ID } from '@/lib/ai/openai';
import { getUserProfileAdmin, updateUserProfileAdmin } from '@/lib/firebase/users-admin';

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
    let currentPackage: { name?: string; description?: string; category?: string } | null = null;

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
 * Tool: getUserContactInfo
 *
 * Gets user's contact information from profile and previous quotation requests.
 */
export const getUserContactInfo = tool({
  description: "Get user's contact information from profile and previous quotation requests. Use this to check what contact information is already available before asking the user for it.",
  inputSchema: z.object({}),
  execute: async () => {
    try {
      // userId will be injected by API route
      console.log('[getUserContactInfo] Called - userId will be injected by API route');
      return {
        email: '',
        name: undefined,
        phone: undefined,
        hasProfile: false,
        note: 'User ID will be injected by API route',
      };
    } catch (error) {
      console.error('Error in getUserContactInfo:', error);
      return {
        email: '',
        name: undefined,
        phone: undefined,
        hasProfile: false,
      };
    }
  },
});

/**
 * Helper function to execute getUserContactInfo with userId
 */
export async function executeGetUserContactInfo(userId: string) {
  try {
    // Fetch user profile
    const profile = await getUserProfileAdmin(userId);
    
    let email = '';
    let name: string | undefined;
    let phone: string | undefined;
    let hasProfile = false;

    if (profile) {
      email = profile.email;
      name = profile.name;
      phone = profile.phone;
      hasProfile = true;
    }

    // If profile missing or missing name/phone, fetch from most recent quotation request
    if ((!profile || !name || !phone) && userId) {
      const quotationRequestsRef = adminDb.collection('users').doc(userId).collection('quotation_requests');
      const snapshot = await quotationRequestsRef
        .orderBy('created_at', 'desc')
        .limit(1)
        .get();

      if (!snapshot.empty) {
        const recentRequest = snapshot.docs[0].data();
        if (!name && recentRequest.contact_name) {
          name = recentRequest.contact_name;
        }
        if (!phone && recentRequest.contact_phone) {
          phone = recentRequest.contact_phone;
        }
        if (!email && recentRequest.contact_email) {
          email = recentRequest.contact_email;
        }
      }
    }

    return {
      email,
      name,
      phone,
      hasProfile,
    };
  } catch (error) {
    console.error('Error in executeGetUserContactInfo:', error);
    return {
      email: '',
      name: undefined,
      phone: undefined,
      hasProfile: false,
    };
  }
}

/**
 * Tool: getRequestStatus
 *
 * Retrieves the status of quotation requests from Firestore.
 */
export const getRequestStatus = tool({
  description: 'ALWAYS use this tool when the user asks about their quotation requests, wants to check status, asks "what requests I have", "show my requests", "check status", or any variation. This tool fetches the current status from the database - DO NOT rely on conversation history. Returns: request ID, status (pending/quoted/completed), service IDs, creation date, and message.',
  inputSchema: z.object({
    requestId: z.string().optional().describe('Specific request ID to check. If not provided, returns all recent requests (up to 10).'),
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
  description: 'Create a quotation request for selected services. Contact fields (name, email, phone) are optional - if not provided, will use existing profile data. Only provide fields that differ from what is already stored. Use this when the user confirms they want to request a quote.',
  inputSchema: z.object({
    serviceIds: z.array(z.string()).describe('Array of selected service/package IDs'),
    contactName: z.string().optional().describe('User full name (optional - will use profile if not provided)'),
    contactEmail: z.string().optional().describe('User email address (optional - will use profile email if not provided)'),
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
            service_ids: data?.service_ids || [],
            contact_name: data?.contact_name || '',
            contact_email: data?.contact_email || '',
            message: data?.message || '',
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
          service_ids: data.service_ids || [],
          contact_name: data.contact_name || '',
          contact_email: data.contact_email || '',
          message: data.message || '',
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
    contactName?: string;
    contactEmail?: string;
    contactPhone?: string;
    message?: string;
  }
) {
  try {
    console.log('[executeCreateQuotationRequest] Starting with:', { userId, params });

    const { serviceIds, contactName, contactEmail, contactPhone, message } = params;

    if (!userId || !Array.isArray(serviceIds) || serviceIds.length === 0) {
      const errorMsg = `Missing required fields: userId=${!!userId}, serviceIds=${serviceIds?.length || 0}`;
      console.error('[executeCreateQuotationRequest] Validation failed:', errorMsg);
      throw new Error('userId and serviceIds[] are required');
    }

    // Step 1: Fetch user profile to get existing contact info
    const profile = await getUserProfileAdmin(userId);
    
    // Step 2: Fetch most recent quotation request if profile missing fields
    let recentRequestData: { contact_name?: string; contact_email?: string; contact_phone?: string } = {};
    if ((!profile || !profile.name || !profile.phone) && userId) {
      const quotationRequestsRef = adminDb.collection('users').doc(userId).collection('quotation_requests');
      const snapshot = await quotationRequestsRef
        .orderBy('created_at', 'desc')
        .limit(1)
        .get();
      
      if (!snapshot.empty) {
        const recentRequest = snapshot.docs[0].data();
        recentRequestData = {
          contact_name: recentRequest.contact_name,
          contact_email: recentRequest.contact_email,
          contact_phone: recentRequest.contact_phone,
        };
      }
    }

    // Step 3: Merge contact info (priority: AI-provided → profile → recent request)
    const finalEmail = contactEmail || profile?.email || recentRequestData.contact_email || '';
    const finalName = contactName || profile?.name || recentRequestData.contact_name || '';
    const finalPhone = contactPhone || profile?.phone || recentRequestData.contact_phone || '';

    // Validate email is available
    if (!finalEmail) {
      throw new Error('Email is required. Please provide contact email or ensure user profile has email.');
    }

    // Step 4: Update user profile with any new/missing fields
    const profileUpdates: { name?: string; phone?: string } = {};
    if (finalName && (!profile || !profile.name)) {
      profileUpdates.name = finalName;
    }
    if (finalPhone && (!profile || !profile.phone)) {
      profileUpdates.phone = finalPhone;
    }

    if (Object.keys(profileUpdates).length > 0) {
      console.log('[executeCreateQuotationRequest] Updating profile with:', profileUpdates);
      await updateUserProfileAdmin(userId, profileUpdates);
    }

    // Step 5: Create quotation request with merged contact info
    const docData = {
      service_ids: serviceIds,
      contact_name: finalName,
      contact_email: finalEmail,
      contact_phone: finalPhone,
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

/**
 * Tool: cancelRequest
 *
 * Cancels a quotation request by updating its status to 'cancelled'.
 */
export const cancelRequest = tool({
  description: 'Cancel a quotation request. Use this when the user explicitly wants to cancel a request. The request will be marked as cancelled (not deleted) so it remains in history. Only pending requests can be cancelled - quoted or completed requests cannot be cancelled.',
  inputSchema: z.object({
    requestId: z.string().describe('The ID of the quotation request to cancel'),
  }),
  execute: async ({ requestId }) => {
    try {
      // userId will be injected by API route
      console.log('[cancelRequest] Called with:', { requestId });
      return {
        success: false,
        note: 'User ID will be injected by API route',
      };
    } catch (error) {
      console.error('Error in cancelRequest:', error);
      return {
        success: false,
        error: 'Failed to cancel request',
      };
    }
  },
});

/**
 * Helper function to execute cancelRequest with userId
 * Called from API route with proper authentication context
 */
export async function executeCancelRequest(userId: string, requestId: string) {
  try {
    const quotationRequestsRef = adminDb.collection('users').doc(userId).collection('quotation_requests');
    const docRef = quotationRequestsRef.doc(requestId);
    
    // Fetch the request to verify it exists and check status
    const doc = await docRef.get();
    
    if (!doc.exists) {
      return {
        success: false,
        error: 'Request not found',
        requestId,
      };
    }

    const data = doc.data();
    const currentStatus = data?.status || 'unknown';

    // Only allow cancelling pending requests
    if (currentStatus !== 'pending') {
      return {
        success: false,
        error: `Cannot cancel request with status "${currentStatus}". Only pending requests can be cancelled.`,
        requestId,
        currentStatus,
      };
    }

    // Check if already cancelled (shouldn't happen if above check works, but safety check)
    if (currentStatus === 'cancelled') {
      return {
        success: false,
        error: 'Request is already cancelled',
        requestId,
      };
    }

    // Update status to cancelled
    await docRef.update({
      status: 'cancelled',
      updated_at: new Date(),
    });

    console.log('[executeCancelRequest] Successfully cancelled request:', requestId);

    return {
      success: true,
      requestId,
      status: 'cancelled',
      message: 'Request has been successfully cancelled',
    };
  } catch (error) {
    console.error('[executeCancelRequest] Error:', error);
    if (error instanceof Error) {
      console.error('[executeCancelRequest] Error message:', error.message);
      console.error('[executeCancelRequest] Error stack:', error.stack);
    }
    return {
      success: false,
      error: 'Failed to cancel request',
      requestId,
    };
  }
}
