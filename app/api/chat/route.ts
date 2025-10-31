import { NextRequest } from 'next/server';
import { openai, ASSISTANT_ID } from '@/lib/ai/openai';
import { searchPackages, showContactForm, getRequestStatus, createQuotationRequest } from '@/lib/ai/tools';

export const runtime = 'nodejs';
export const maxDuration = 60; // 60 seconds max for streaming

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { threadId, message, userId } = body;

    // Verify authentication
    if (!userId) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      );
    }

    if (!message || typeof message !== 'string') {
      return new Response(
        JSON.stringify({ error: 'Message is required' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Create or retrieve thread
    let thread;
    if (threadId) {
      try {
        thread = await openai.beta.threads.retrieve(threadId);
      } catch (error) {
        console.error('Error retrieving thread:', error);
        // If thread not found, create a new one
        thread = await openai.beta.threads.create();
      }
    } else {
      thread = await openai.beta.threads.create();
    }

    // Add user message to thread
    await openai.beta.threads.messages.create(thread.id, {
      role: 'user',
      content: message,
    });

    // Create streaming response
    const encoder = new TextEncoder();

    const stream = new ReadableStream({
      async start(controller) {
        try {
          // Send thread ID first
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({ type: 'thread_id', threadId: thread.id })}\n\n`)
          );

          // Create and stream the run
          const runStream = openai.beta.threads.runs.stream(thread.id, {
            assistant_id: ASSISTANT_ID,
          });

          for await (const event of runStream) {
            try {
              // Handle text deltas (streaming content)
              if (event.event === 'thread.message.delta') {
                const delta = event.data.delta;
                if (delta.content && delta.content[0]) {
                  const content = delta.content[0];
                  if (content.type === 'text' && content.text?.value) {
                    controller.enqueue(
                      encoder.encode(
                        `data: ${JSON.stringify({ type: 'text_delta', content: content.text.value })}\n\n`
                      )
                    );
                  }
                }
              }

              // Handle tool calls (requires_action)
              if (event.event === 'thread.run.requires_action') {
                const action = event.data.required_action;
                if (action?.type === 'submit_tool_outputs') {
                  const toolCalls = action.submit_tool_outputs.tool_calls;

                  console.log(`[TOOL CALLS] Assistant requested ${toolCalls.length} tool(s):`, toolCalls.map(t => t.function.name));

                  // Execute all tool calls
                  const toolOutputs = await Promise.all(
                    toolCalls.map(async (toolCall) => {
                      try {
                        const args = JSON.parse(toolCall.function.arguments);
                        console.log(`[TOOL EXEC] Executing ${toolCall.function.name} with args:`, args);

                        // Normalize function name (handle both camelCase and snake_case)
                        const funcName = toolCall.function.name;
                        let output;
                        switch (funcName) {
                          case 'searchPackages':
                          case 'search_packages':
                            output = await searchPackages(args);
                            // Send tool result to frontend for rendering
                            controller.enqueue(
                              encoder.encode(
                                `data: ${JSON.stringify({ type: 'tool_result', tool: 'searchPackages', result: output })}\n\n`
                              )
                            );
                            break;

                          case 'showContactForm':
                          case 'show_contact_form':
                            output = await showContactForm();
                            controller.enqueue(
                              encoder.encode(
                                `data: ${JSON.stringify({ type: 'tool_result', tool: 'showContactForm', result: output })}\n\n`
                              )
                            );
                            break;

                          case 'getRequestStatus':
                          case 'get_request_status':
                            // Normalize parameter names
                            const requestId = args.requestId || args.request_id;
                            output = await getRequestStatus({ userId, requestId });
                            controller.enqueue(
                              encoder.encode(
                                `data: ${JSON.stringify({ type: 'tool_result', tool: 'getRequestStatus', result: output })}\n\n`
                              )
                            );
                            break;

                          case 'createQuotationRequest':
                          case 'create_quotation_request': {
                            // Normalize parameter names (handle both camelCase and snake_case)
                            const serviceIds = (args.serviceIds || args.service_ids || []) as string[];
                            // Handle contact object or flat parameters
                            const contactObj = args.contact || {};
                            const message = (args.message || '') as string;
                            
                            const payload = {
                              userId,
                              serviceIds,
                              contact: {
                                name: contactObj.name || args.contact_name || '',
                                email: contactObj.email || args.contact_email || '',
                                phone: contactObj.phone || args.contact_phone || '',
                              },
                              message,
                            };
                            output = await createQuotationRequest(payload);
                            controller.enqueue(
                              encoder.encode(
                                `data: ${JSON.stringify({ type: 'tool_result', tool: 'createQuotationRequest', result: output })}\n\n`
                              )
                            );
                            break;
                          }

                          default:
                            output = { error: `Unknown tool: ${toolCall.function.name}` };
                        }

                        console.log(`[TOOL RESULT] ${toolCall.function.name} returned:`, output);

                        return {
                          tool_call_id: toolCall.id,
                          output: JSON.stringify(output),
                        };
                      } catch (toolError) {
                        console.error(`[TOOL ERROR] ${toolCall.function.name} failed:`, toolError);
                        return {
                          tool_call_id: toolCall.id,
                          output: JSON.stringify({ error: 'Tool execution failed' }),
                        };
                      }
                    })
                  );

                  // Submit tool outputs back to the assistant
                  await openai.beta.threads.runs.submitToolOutputs(event.data.id, {
                    thread_id: thread.id,
                    tool_outputs: toolOutputs,
                  });
                }
              }

              // Handle completion
              if (event.event === 'thread.run.completed') {
                controller.enqueue(
                  encoder.encode(`data: ${JSON.stringify({ type: 'done' })}\n\n`)
                );
              }

              // Handle errors
              if (event.event === 'thread.run.failed') {
                console.error('Run failed:', event.data);
                controller.enqueue(
                  encoder.encode(
                    `data: ${JSON.stringify({ type: 'error', error: 'Assistant run failed' })}\n\n`
                  )
                );
              }
            } catch (eventError) {
              console.error('Error processing event:', eventError);
            }
          }

          controller.close();
        } catch (streamError) {
          console.error('Stream error:', streamError);
          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify({ type: 'error', error: 'Streaming failed' })}\n\n`
            )
          );
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache, no-transform',
        'Connection': 'keep-alive',
        'X-Accel-Buffering': 'no',
      },
    });
  } catch (error) {
    console.error('Chat API error:', error);
    return new Response(
      JSON.stringify({ error: 'Failed to process message' }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }
}
