'use client';

import { useChat, type UIMessage } from '@ai-sdk/react';
import { useEffect, useRef, useState } from 'react';
import { useAuth } from '@/lib/firebase/auth-context';
import { getUserSession, updateSessionMessages, updateSelectedServices } from '@/lib/firebase/sessions';
import type { Message } from '@/lib/types/chat';
import { MessageBubble } from './MessageBubble';
import { PackageCard } from './PackageCard';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Send, Loader2 } from 'lucide-react';

interface AuthenticatedChatProps {
  initialQuery: string;
}

export function AuthenticatedChat({ initialQuery }: AuthenticatedChatProps) {
  const { user, userProfile } = useAuth();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [initialMessages, setInitialMessages] = useState<UIMessage[]>([]);
  const [isInitialized, setIsInitialized] = useState(false);

  // Tool UI state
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

  // Load existing session messages
  useEffect(() => {
    const loadSession = async () => {
      if (!user || isInitialized) return;

      try {
        const session = await getUserSession(user.uid);
        if (session && session.messages.length > 0) {
          // Convert to AI SDK 5 format - UIMessage requires parts array
          const aiMessages = session.messages.map((msg: Message) => ({
            id: msg.id,
            role: msg.role as 'user' | 'assistant',
            parts: [{ type: 'text' as const, text: msg.content }],
          })) as UIMessage[];
          setInitialMessages(aiMessages);
          setSelectedServiceIds(session.selected_service_ids || []);
        } else if (initialQuery) {
          // No existing session, start with initial query
          setInitialMessages([{
            id: `${Date.now()}-user`,
            role: 'user' as const,
            parts: [{ type: 'text' as const, text: initialQuery }],
          }] as UIMessage[]);
        }
      } catch (error) {
        console.error('Error loading session:', error);
        // Start fresh with initial query
        if (initialQuery) {
          setInitialMessages([{
            id: `${Date.now()}-user`,
            role: 'user' as const,
            parts: [{ type: 'text' as const, text: initialQuery }],
          }] as UIMessage[]);
        }
      } finally {
        setIsInitialized(true);
      }
    };

    loadSession();
  }, [user, initialQuery, isInitialized]);

  // Pre-fill contact form when userProfile is available
  useEffect(() => {
    if (userProfile && !contactEmail) {
      setContactName(userProfile.company || '');
      setContactEmail(userProfile.email || '');
    }
  }, [userProfile, contactEmail]);

  // Use the Vercel AI SDK 5's useChat hook
  const {
    messages,
    sendMessage,
    status,
    error,
    stop,
  } = useChat({
    api: '/api/chat',
    body: {
      userId: user?.uid,
    },
    initialMessages,
    onFinish: async ({ message }) => {
      console.log('[AuthenticatedChat] Message finished:', message);

      // Save messages to Firestore
      if (user && messages.length > 0) {
        const firestoreMessages: Message[] = messages.map(m => ({
          id: m.id,
          role: m.role as 'user' | 'assistant',
          content: m.parts[0]?.text || '',
          timestamp: new Date(),
        }));
        await updateSessionMessages(user.uid, firestoreMessages).catch(console.error);
      }
    },
    onError: (error) => {
      console.error('[AuthenticatedChat] Error:', error);
    },
  });

  // Local input state
  const [input, setInput] = useState('');

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Handle tool results from data stream
  useEffect(() => {
    if (!data) return;

    // Parse data array for tool results
    const latestData = Array.isArray(data) ? data[data.length - 1] : data;

    if (latestData) {
      console.log('[AuthenticatedChat] Received data:', latestData);

      // Handle different tool results
      // Note: This depends on how we structure the data stream
      // For now, this is a placeholder
    }
  }, [data]);

  if (!isInitialized) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto px-6 py-8">
        <div className="mx-auto max-w-3xl space-y-6">
          {messages.map((message) => (
            <MessageBubble
              key={message.id}
              message={{
                id: message.id,
                role: message.role as 'user' | 'assistant',
                content: message.parts[0]?.text || '',
                timestamp: new Date(),
              }}
            />
          ))}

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

          {/* Tool: showContactForm → render form */}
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
                          const resData = await res.json();
                          setSubmitResult(`✅ Request submitted successfully! ID: ${resData.id}`);
                          setContactMsg('');
                          setContactPhone('');
                          setShowContactFormUI(false);
                        } else {
                          const errorData = await res.json().catch(() => ({ error: 'Unknown error' }));
                          setSubmitResult(`Failed: ${errorData.error || 'Please try again'}`);
                        }
                      } catch (err) {
                        console.error('Submit error:', err);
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

          {/* Show loading indicator */}
          {status === 'streaming' && (
            <div className="flex items-center gap-2 text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Thinking...</span>
            </div>
          )}

          {/* Show error */}
          {error && (
            <div className="rounded-lg border border-red-500 bg-red-50 dark:bg-red-950/20 p-4 text-sm text-red-600 dark:text-red-400">
              Error: {error.message}
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input Area */}
      <div className="border-t border-border bg-background px-6 py-4">
        <div className="mx-auto max-w-3xl">
          <form onSubmit={(e) => {
            e.preventDefault();
            if (input.trim() && status !== 'streaming') {
              sendMessage({ content: input });
              setInput('');
            }
          }} className="flex gap-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={status === 'streaming' ? "Waiting for response..." : "Ask me anything about finding the right services..."}
              className="flex-1"
              disabled={status === 'streaming'}
            />
            <Button
              type="submit"
              size="icon"
              disabled={!input.trim() || status === 'streaming'}
            >
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
