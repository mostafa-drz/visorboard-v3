'use client';

import { useEffect, useRef, useState } from 'react';
import { useAuth } from '@/lib/firebase/auth-context';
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
  const { user, loading: authLoading } = useAuth();
  const { state, addMessage, setStep, setAnswer, togglePackage } = useAnonymousChat();
  const [input, setInput] = useState('');
  const [showSignupGate, setShowSignupGate] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const initializedRef = useRef(false);

  // Authenticated user state
  const [authMessages, setAuthMessages] = useState<AuthMessage[]>([]);
  const authInitializedRef = useRef(false);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [state.messages, authMessages]);

  // Initialize authenticated user chat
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
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setAuthMessages([userMsg]);

      // Add welcome message
      setTimeout(() => {
        const assistantMsg: AuthMessage = {
          id: `${Date.now()}-assistant`,
          role: 'assistant',
          content:
            "Thanks for your question! I'm ready to help you find the right services for your business. The AI-powered chatbot will be available in Milestone 3. For now, feel free to explore or ask questions!",
          timestamp: new Date(),
        };
        setAuthMessages((prev) => [...prev, assistantMsg]);
      }, 500);
    }
  }, [user, initialQuery]);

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
    if (!input.trim()) return;

    if (user) {
      // Authenticated user - placeholder response until Milestone 3
      const userMsg: AuthMessage = {
        id: `${Date.now()}-user`,
        role: 'user',
        content: input,
        timestamp: new Date(),
      };
      setAuthMessages((prev) => [...prev, userMsg]);
      setInput('');

      setTimeout(() => {
        const assistantMsg: AuthMessage = {
          id: `${Date.now()}-assistant`,
          role: 'assistant',
          content:
            "I understand your question. The AI-powered chatbot will be available in Milestone 3 to provide personalized recommendations. Stay tuned!",
          timestamp: new Date(),
        };
        setAuthMessages((prev) => [...prev, assistantMsg]);
      }, 500);
    } else {
      // Anonymous user - mocked response
      addMessage({ role: 'user', content: input });
      setInput('');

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
                placeholder="Ask me anything about finding the right services..."
                className="flex-1"
              />
              <Button onClick={handleSendMessage} size="icon" disabled={!input.trim()}>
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
