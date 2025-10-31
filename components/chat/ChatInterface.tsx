'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useAuth } from '@/lib/firebase/auth-context';
import { getUserSession, updateSessionMessages, updateSelectedServices } from '@/lib/firebase/sessions';
import type { Message } from '@/lib/types/chat';
import { useAnonymousChat } from '@/hooks/useAnonymousChat';
import { mockQuestions, mockPackages } from '@/lib/mock-data';
import { MessageBubble } from './MessageBubble';
import { QuickReplyButtons } from './QuickReplyButtons';
import { PackageCard } from './PackageCard';
import { SignupGate } from '../anonymous/SignupGate';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Send, Loader2 } from 'lucide-react';

interface ChatInterfaceProps {
  initialQuery: string;
}

interface AuthMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export function ChatInterface({ initialQuery }: ChatInterfaceProps) {
  const { user, userProfile, loading: authLoading } = useAuth();
  const { state, addMessage, setStep, setAnswer, togglePackage } = useAnonymousChat();
  const [input, setInput] = useState('');
  const [showSignupGate, setShowSignupGate] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const initializedRef = useRef(false);

  // Authenticated user state
  const [authMessages, setAuthMessages] = useState<AuthMessage[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [currentStreamContent, setCurrentStreamContent] = useState('');
  const authInitializedRef = useRef(false);
  // Tool UI state (authenticated)
  const [toolPackages, setToolPackages] = useState<Array<{ id: string; name: string; description: string; category: string }>>([]);
  const [selectedServiceIds, setSelectedServiceIds] = useState<string[]>([]);
  const [showContactFormUI, setShowContactFormUI] = useState(false);
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactMsg, setContactMsg] = useState('');
  const [submitBusy, setSubmitBusy] = useState(false);
  const [submitResult, setSubmitResult] = useState<string | null>(null);
  const [requestStatuses, setRequestStatuses] = useState<Array<{ id: string; status: string; created_at: string }>>([]);
  

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [state.messages, authMessages]);

  // Load existing authenticated session (messages + selected services)
  useEffect(() => {
    const loadSession = async () => {
      if (!user || authInitializedRef.current) return;
      try {
        const session = await getUserSession(user.uid);
        if (session) {
          setAuthMessages(session.messages as unknown as AuthMessage[]);
          setSelectedServiceIds(session.selected_service_ids || []);
          authInitializedRef.current = true;
        }
      } catch {
        // Non-blocking if session not found
      }
    };
    loadSession();
  }, [user]);

  // Pre-fill contact form when userProfile is available or when form is shown
  useEffect(() => {
    if (userProfile && (showContactFormUI || !contactEmail)) {
      setContactName(userProfile.company || '');
      setContactEmail(userProfile.email || '');
    }
  }, [userProfile, showContactFormUI, contactEmail]);

  // Handle tool results from the stream
  const handleToolResult = useCallback((toolResult: any) => {
    const { toolCallId, toolName, result } = toolResult;

    console.log('[handleToolResult]', { toolName, result });

    if (toolName === 'searchPackages' && result?.packages) {
      setToolPackages(result.packages);
      // Auto-select first package if none selected
      if (selectedServiceIds.length === 0 && result.packages.length > 0) {
        const firstPackageId = result.packages[0].id;
        setSelectedServiceIds([firstPackageId]);
        if (user) {
          updateSelectedServices(user.uid, [firstPackageId]).catch(() => {});
        }
      }
    } else if (toolName === 'showContactForm' && result?.show) {
      setShowContactFormUI(true);
    } else if (toolName === 'getRequestStatus' && result?.requests) {
      setRequestStatuses(result.requests);
    }
  }, [user, selectedServiceIds]);

  // Send message to AI API
  const sendMessageToAssistant = useCallback(async (message: string) => {
    if (!user) return;

    setIsStreaming(true);
    setCurrentStreamContent('');

    // Add user message to the conversation
    const userMessage: AuthMessage = {
      id: `${Date.now()}-user`,
      role: 'user',
      content: message,
      timestamp: new Date(),
    };

    // Build messages array from history + new message
    const updatedMessages = [...authMessages, userMessage];
    setAuthMessages(updatedMessages);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages: updatedMessages,
          userId: user.uid,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to get response from assistant');
      }

      if (!response.body) {
        throw new Error('No response body');
      }

      // Handle data stream from Vercel AI SDK
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      const assistantMessageId = `${Date.now()}-assistant`;
      let accumulatedContent = '';
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();

        if (done) {
          // Finalize the assistant message
          if (accumulatedContent) {
            setAuthMessages(prev => {
              const assistantMsg: AuthMessage = {
                id: assistantMessageId,
                role: 'assistant',
                content: accumulatedContent,
                timestamp: new Date(),
              };
              const next: AuthMessage[] = [...prev, assistantMsg];
              // Persist updated messages
              if (user) {
                updateSessionMessages(user.uid, next as unknown as Message[]).catch(() => {});
              }
              return next;
            });
            setCurrentStreamContent('');
          }
          setIsStreaming(false);
          break;
        }

        // Decode chunk and add to buffer
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (!line.trim() || line === 'data: [DONE]') continue;

          try {
            // SSE format: "data: {...}"
            if (line.startsWith('data: ')) {
              const data = JSON.parse(line.substring(6));

              console.log('[Stream] Event:', data.type, data);

              // Handle different event types
              switch (data.type) {
                case 'text-start':
                  // New text block starting
                  console.log('[Stream] Text started:', data.id);
                  break;

                case 'text-delta':
                  // Text chunk
                  if (data.delta) {
                    accumulatedContent += data.delta;
                    setCurrentStreamContent(accumulatedContent);
                  }
                  break;

                case 'text-end':
                  // Text block completed
                  console.log('[Stream] Text ended');
                  break;

                case 'tool-input-available':
                  // Tool was called
                  console.log('[Stream] Tool called:', data.toolName, data.input);
                  break;

                case 'tool-output-available':
                  // Tool result available
                  console.log('[Stream] Tool result:', data.toolName, data.output);
                  handleToolResult({
                    toolCallId: data.toolCallId,
                    toolName: data.toolName,
                    result: data.output,
                  });
                  break;

                case 'error':
                  console.error('[Stream] Error:', data.error);
                  break;

                case 'finish':
                  console.log('[Stream] Finished:', data.finishReason);
                  break;
              }
            }
          } catch (parseError) {
            console.warn('[Stream] Failed to parse line:', line, parseError);
          }
        }
      }
    } catch (error) {
      console.error('Error sending message:', error);
      setAuthMessages(prev => [...prev, {
        id: `${Date.now()}-error`,
        role: 'assistant',
        content: 'Sorry, there was an error processing your message. Please try again.',
        timestamp: new Date(),
      }]);
      setIsStreaming(false);
      setCurrentStreamContent('');
    }
  }, [user, authMessages, handleToolResult]);

  // Initialize authenticated user chat with initial query when no history exists
  useEffect(() => {
    if (user && !authInitializedRef.current && initialQuery) {
      authInitializedRef.current = true;

      // Add user's initial query
      const userMsg: AuthMessage = {
        id: `${Date.now()}-user`,
        role: 'user',
        content: initialQuery,
        timestamp: new Date(),
      };
      setAuthMessages([userMsg]);
      // Persist user message
      updateSessionMessages(user.uid, [userMsg as unknown as Message]).catch(() => {});

      // Send initial query to OpenAI
      sendMessageToAssistant(initialQuery);
    }
  }, [user, initialQuery, sendMessageToAssistant]);

  // Initialize anonymous user chat with mocked Q&A (only once)
  useEffect(() => {
    if (!user && !authLoading && !initializedRef.current && state.messages.length === 0 && initialQuery) {
      initializedRef.current = true;

      addMessage({ role: 'user', content: initialQuery });

      // Add first question after a short delay
      setTimeout(() => {
        addMessage({ role: 'assistant', content: mockQuestions.q1.text });
        setStep('q1');
      }, 500);
    }
  }, [user, authLoading, initialQuery, state.messages.length, addMessage, setStep]);

  const handleQuickReply = (questionId: 'q1' | 'q2' | 'q3', value: string, label: string) => {
    // Add user's answer
    addMessage({ role: 'user', content: label });
    setAnswer(questionId, value);

    // Determine next step
    if (questionId === 'q1') {
      setTimeout(() => {
        addMessage({ role: 'assistant', content: mockQuestions.q2.text });
        setStep('q2');
      }, 500);
    } else if (questionId === 'q2') {
      setTimeout(() => {
        addMessage({ role: 'assistant', content: mockQuestions.q3.text });
        setStep('q3');
      }, 500);
    } else if (questionId === 'q3') {
      setTimeout(() => {
        addMessage({
          role: 'assistant',
          content: "Thanks for sharing! Given this, I'd recommend the following packages to get started:",
        });
        setStep('packages');
      }, 500);
    }
  };

  const handlePackageToggle = (packageId: string) => {
    if (state.selectedPackages.length === 0) {
      // First selection triggers signup gate
      togglePackage(packageId);
      setShowSignupGate(true);
    } else {
      // Already have selections, just toggle
      togglePackage(packageId);
    }
  };

  const handleSendMessage = () => {
    if (!input.trim() || isStreaming) return;

    const messageContent = input.trim();
    setInput('');

    if (user) {
      // Authenticated user - send to OpenAI Assistants API
      const userMsg: AuthMessage = {
        id: `${Date.now()}-user`,
        role: 'user',
        content: messageContent,
        timestamp: new Date(),
      };
      setAuthMessages((prev) => {
        const next = [...prev, userMsg];
        // Persist updated messages
        updateSessionMessages(user.uid, next as unknown as Message[]).catch(() => {});
        return next;
      });

      // Send to assistant
      sendMessageToAssistant(messageContent);
    } else {
      // Anonymous user - mocked response
      addMessage({ role: 'user', content: messageContent });

      setTimeout(() => {
        addMessage({
          role: 'assistant',
          content:
            "Thanks for your message! For now, I'm showing you mocked responses. Sign up to get real AI-powered recommendations!",
        });
      }, 500);
    }
  };

  // Show loading state while checking auth
  if (authLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  // Authenticated user experience - clean chat interface
  if (user) {
    return (
      <div className="flex h-full flex-col">
        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto px-6 py-8">
          <div className="mx-auto max-w-3xl space-y-6">
            {authMessages.map((message) => (
              <MessageBubble key={message.id} message={message} />
            ))}

            {/* Show streaming message */}
            {isStreaming && currentStreamContent && (
              <MessageBubble
                key="streaming"
                message={{
                  id: 'streaming',
                  role: 'assistant',
                  content: currentStreamContent,
                  timestamp: new Date(),
                }}
              />
            )}

            {/* Tool: searchPackages → render package cards */}
            {toolPackages.length > 0 && (
              <div className="grid gap-4 sm:grid-cols-2">
                {toolPackages.map((pkg) => (
                  <PackageCard
                    key={pkg.id}
                    package={{ ...pkg, cost: '—' }}
                    selected={selectedServiceIds.includes(pkg.id)}
                    onToggle={async () => {
                      const next = selectedServiceIds.includes(pkg.id)
                        ? selectedServiceIds.filter((id) => id !== pkg.id)
                        : [...selectedServiceIds, pkg.id];
                      setSelectedServiceIds(next);
                      if (user) {
                        await updateSelectedServices(user.uid, next).catch(() => {});
                      }
                    }}
                  />
                ))}
              </div>
            )}

            {/* Tool: showContactForm → render basic form (placeholder) */}
            {showContactFormUI && (
              <div className="rounded-lg border border-border p-4">
                <div className="mb-2 font-semibold">Request a Quote</div>
                <div className="grid gap-2">
                  <Input placeholder="Your name" value={contactName} onChange={(e) => setContactName(e.target.value)} />
                  <Input placeholder="Email" type="email" value={contactEmail} onChange={(e) => setContactEmail(e.target.value)} />
                  <Input placeholder="Phone (optional)" value={contactPhone} onChange={(e) => setContactPhone(e.target.value)} />
                  <Input placeholder="Message" value={contactMsg} onChange={(e) => setContactMsg(e.target.value)} />
                  <div className="flex gap-2">
                    <Button
                      onClick={async () => {
                        if (!user || !contactEmail) {
                          setSubmitResult('Please provide an email address');
                          return;
                        }
                        if (selectedServiceIds.length === 0) {
                          setSubmitResult('Please select at least one service package');
                          return;
                        }
                        setSubmitBusy(true);
                        setSubmitResult(null);
                        try {
                          const res = await fetch('/api/requests', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                              userId: user.uid,
                              serviceIds: selectedServiceIds,
                              contact: { name: contactName, email: contactEmail, phone: contactPhone },
                              message: contactMsg,
                            }),
                          });
                          if (res.ok) {
                            const data = await res.json();
                            setSubmitResult(`✅ Request submitted successfully! ID: ${data.id}`);
                            setContactMsg('');
                            setContactPhone('');
                            setShowContactFormUI(false);
                          } else {
                            const errorData = await res.json().catch(() => ({ error: 'Unknown error' }));
                            setSubmitResult(`Failed: ${errorData.error || 'Please try again'}`);
                          }
                        } catch (error) {
                          console.error('Submit error:', error);
                          setSubmitResult('Failed to submit. Please check your connection and try again.');
                        } finally {
                          setSubmitBusy(false);
                        }
                      }}
                      disabled={submitBusy}
                    >
                      {submitBusy ? 'Submitting...' : 'Submit'}
                    </Button>
                    <Button variant="secondary" onClick={() => setShowContactFormUI(false)}>Close</Button>
                  </div>
                  {submitResult && (
                    <div className={`text-sm mt-2 ${
                      submitResult.startsWith('✅') 
                        ? 'text-green-600 dark:text-green-400' 
                        : 'text-red-600 dark:text-red-400'
                    }`}>
                      {submitResult}
                    </div>
                  )}
                  {selectedServiceIds.length === 0 && toolPackages.length > 0 && (
                    <div className="text-xs text-muted-foreground mt-2">
                      💡 Select service packages above to include them in your request
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Tool: getRequestStatus → render list */}
            {requestStatuses.length > 0 && (
              <div className="rounded-lg border border-border p-4">
                <div className="mb-2 font-semibold">Your recent requests</div>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  {requestStatuses.map((r) => (
                    <li key={r.id} className="flex items-center justify-between">
                      <span className="truncate">{r.id}</span>
                      <span className="ml-4 rounded bg-muted px-2 py-0.5 text-foreground">{r.status}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Show loading indicator when streaming starts */}
            {isStreaming && !currentStreamContent && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Thinking...</span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input Area */}
        <div className="border-t border-border bg-background px-6 py-4">
          <div className="mx-auto max-w-3xl">
            <div className="flex gap-2">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && !isStreaming && handleSendMessage()}
                placeholder={isStreaming ? "Waiting for response..." : "Ask me anything about finding the right services..."}
                className="flex-1"
                disabled={isStreaming}
              />
              <Button
                onClick={handleSendMessage}
                size="icon"
                disabled={!input.trim() || isStreaming}
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Anonymous user experience - mocked Q&A flow
  return (
    <div className="flex h-full flex-col">
      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto px-6 py-8">
        <div className="mx-auto max-w-3xl space-y-6">
          {state.messages.map((message) => (
            <MessageBubble key={message.id} message={message} />
          ))}

          {/* Quick Reply Buttons */}
          {state.currentStep === 'q1' && (
            <QuickReplyButtons
              options={mockQuestions.q1.options}
              onSelect={(value, label) => handleQuickReply('q1', value, label)}
            />
          )}
          {state.currentStep === 'q2' && (
            <QuickReplyButtons
              options={mockQuestions.q2.options}
              onSelect={(value, label) => handleQuickReply('q2', value, label)}
            />
          )}
          {state.currentStep === 'q3' && (
            <QuickReplyButtons
              options={mockQuestions.q3.options}
              onSelect={(value, label) => handleQuickReply('q3', value, label)}
            />
          )}

          {/* Package Cards */}
          {state.currentStep === 'packages' && (
            <div className="grid gap-4 sm:grid-cols-2">
              {mockPackages.map((pkg) => (
                <PackageCard
                  key={pkg.id}
                  package={pkg}
                  selected={state.selectedPackages.includes(pkg.id)}
                  onToggle={() => handlePackageToggle(pkg.id)}
                />
              ))}
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input Area */}
      <div className="border-t border-border bg-background px-6 py-4">
        <div className="mx-auto max-w-3xl">
          <div className="flex gap-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder="Send a message..."
              className="flex-1"
            />
            <Button onClick={handleSendMessage} size="icon" disabled={!input.trim()}>
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Signup Gate Modal */}
      <SignupGate open={showSignupGate} onOpenChange={setShowSignupGate} />
    </div>
  );
}
