import { NextRequest } from 'next/server';
import { streamText, stepCountIs } from 'ai';
import { openai } from '@ai-sdk/openai';
import {
  searchPackages,
  showContactForm,
  getRequestStatus as getRequestStatusTool,
  getUserContactInfo as getUserContactInfoTool,
  createQuotationRequest as createQuotationRequestTool,
  cancelRequest as cancelRequestTool,
  executeGetRequestStatus,
  executeGetUserContactInfo,
  executeCreateQuotationRequest,
  executeCancelRequest,
} from '@/lib/ai/tools';
import { updateSessionMessagesAdmin } from '@/lib/firebase/sessions-admin';
import type { Message } from '@/lib/types/chat';

export const runtime = 'nodejs';
export const maxDuration = 60; // 60 seconds max for streaming

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { messages, userId } = body;

    console.log('[Chat API] Request:', { userId, messageCount: messages?.length });

    // Verify authentication
    if (!userId) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      );
    }

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return new Response(
        JSON.stringify({ error: 'Messages array is required' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Convert our Message format to Vercel AI SDK format
    const formattedMessages = messages.map((msg: Message) => ({
      role: msg.role,
      content: msg.content,
    }));

    console.log('[Chat API] Calling streamText with', formattedMessages.length, 'messages');

    // Create tools with userId injected for security
    const toolsWithContext = {
      searchPackages,
      showContactForm,

      // Wrap getUserContactInfo to inject userId
      getUserContactInfo: {
        ...getUserContactInfoTool,
        execute: async () => {
          console.log('[getUserContactInfo] Executing with userId:', userId);
          return await executeGetUserContactInfo(userId);
        },
      },

      // Wrap getRequestStatus to inject userId
      getRequestStatus: {
        ...getRequestStatusTool,
        execute: async ({ requestId }: { requestId?: string }) => {
          console.log('[getRequestStatus] Executing with userId:', userId, 'requestId:', requestId);
          return await executeGetRequestStatus(userId, requestId);
        },
      },

      // Wrap createQuotationRequest to inject userId
      createQuotationRequest: {
        ...createQuotationRequestTool,
        execute: async ({
          serviceIds,
          contactName,
          contactEmail,
          contactPhone,
          message,
        }: {
          serviceIds: string[];
          contactName?: string;
          contactEmail?: string;
          contactPhone?: string;
          message?: string;
        }) => {
          console.log('[createQuotationRequest] Executing with userId:', userId);
          console.log('[createQuotationRequest] Parameters:', {
            serviceIds,
            contactName,
            contactEmail,
            contactPhone,
            message,
          });
          return await executeCreateQuotationRequest(userId, {
            serviceIds,
            contactName,
            contactEmail,
            contactPhone,
            message,
          });
        },
      },

      // Wrap cancelRequest to inject userId
      cancelRequest: {
        ...cancelRequestTool,
        execute: async ({ requestId }: { requestId: string }) => {
          console.log('[cancelRequest] Executing with userId:', userId, 'requestId:', requestId);
          return await executeCancelRequest(userId, requestId);
        },
      },
    };

    // Use streamText with multi-step tool calling
    const result = streamText({
      model: openai('gpt-4o-mini'),
      messages: formattedMessages,
      system: `You are a helpful AI assistant for Visorboard, a platform that helps users find and select service packages.

Your role:
- Help users discover relevant service packages based on their needs
- Answer questions about available services in three categories:
  1. Freelance/Fractional services (fractional CTO, part-time specialists, etc.)
  2. AI Assistants (customer support bots, automation, etc.)
  3. Tool Implementation (custom dashboards, integrations, etc.)
- Guide users through the quotation request process
- Check status of their previous requests using the getRequestStatus tool

IMPORTANT: When users ask about their requests, status, or what they've requested:
- ALWAYS call getRequestStatus tool to get current data from the database
- DO NOT rely on conversation history for request status
- Use phrases like "check status", "what requests I have", "show my requests", "what services I requested" as triggers to call getRequestStatus

When users want to cancel a request:
- Use getRequestStatus to find the request ID if the user mentions it by name/description
- Use cancelRequest tool with the request ID
- Only pending requests can be cancelled - inform user if they try to cancel a quoted/completed request

When users express interest in services:
1. Use searchPackages to find relevant options
2. Present the packages clearly
3. When they're ready to request a quote:
   - First, use getUserContactInfo to check what contact information is already available
   - Confirm existing information with the user (e.g., "I have your email as user@example.com, is that correct?")
   - Only ask for missing information (name, phone number)
   - Use createQuotationRequest with only the fields that are new or different from stored information
4. Use showContactForm if you need to collect information in a structured way

Be conversational, helpful, and professional. Always confirm existing information before asking for new details.`,

      tools: toolsWithContext,
      stopWhen: stepCountIs(5), // Allow AI to call tools and then synthesize response

      temperature: 0.7,

      // Optional: Enable experimental features
      // experimental_telemetry: {
      //   isEnabled: true,
      //   functionId: 'visorboard-chat',
      // },

      onFinish: async ({ finishReason, usage, text, toolCalls }) => {
        console.log('[Chat API] Stream finished:', {
          finishReason,
          usage,
          toolCallCount: toolCalls?.length || 0,
          responseLength: text?.length || 0,
        });

        // Save the assistant's response to Firestore
        if (text) {
          try {
            const assistantMessage: Message = {
              id: `${Date.now()}-assistant`,
              role: 'assistant',
              content: text,
              timestamp: new Date(),
            };

            const updatedMessages = [...messages, assistantMessage];
            await updateSessionMessagesAdmin(userId, updatedMessages);
            console.log('[Chat API] Saved assistant message to Firestore');
          } catch (saveError) {
            console.error('[Chat API] Failed to save message:', saveError);
          }
        }
      },
    });

    // Return streaming response with data (text + tool results)
    return result.toUIMessageStreamResponse({
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache, no-transform',
        'Connection': 'keep-alive',
        'X-Accel-Buffering': 'no',
      },
    });
  } catch (error) {
    console.error('[Chat API] Error:', error);
    return new Response(
      JSON.stringify({
        error: 'Failed to process message',
        details: error instanceof Error ? error.message : 'Unknown error',
      }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }
}
