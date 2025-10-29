import { useState, useEffect } from 'react';
import { AnonymousChatState, Message } from '@/lib/types/chat';

const STORAGE_KEY = 'visorboard_anonymous_chat';

const initialState: AnonymousChatState = {
  messages: [],
  currentStep: 'initial',
  selectedPackages: [],
  answers: {},
};

export function useAnonymousChat() {
  const [state, setState] = useState<AnonymousChatState>(initialState);

  // Load from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        // Convert timestamp strings back to Date objects
        const messages = parsed.messages.map((msg: any) => ({
          ...msg,
          timestamp: new Date(msg.timestamp),
        }));
        setState({ ...parsed, messages });
      } catch (error) {
        console.error('Failed to parse stored chat state:', error);
      }
    }
  }, []);

  // Save to localStorage whenever state changes
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const addMessage = (message: Omit<Message, 'id' | 'timestamp'>) => {
    const newMessage: Message = {
      ...message,
      id: Date.now().toString(),
      timestamp: new Date(),
    };
    setState((prev) => ({
      ...prev,
      messages: [...prev.messages, newMessage],
    }));
  };

  const setStep = (step: AnonymousChatState['currentStep']) => {
    setState((prev) => ({ ...prev, currentStep: step }));
  };

  const setAnswer = (questionId: 'q1' | 'q2' | 'q3', value: string) => {
    setState((prev) => ({
      ...prev,
      answers: { ...prev.answers, [questionId]: value },
    }));
  };

  const togglePackage = (packageId: string) => {
    setState((prev) => ({
      ...prev,
      selectedPackages: prev.selectedPackages.includes(packageId)
        ? prev.selectedPackages.filter((id) => id !== packageId)
        : [...prev.selectedPackages, packageId],
    }));
  };

  const clearState = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState(initialState);
  };

  return {
    state,
    addMessage,
    setStep,
    setAnswer,
    togglePackage,
    clearState,
  };
}
