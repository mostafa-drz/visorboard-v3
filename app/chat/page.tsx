'use client';

import { Header } from '@/components/layout/Header';
import { ChatInterface } from '@/components/chat/ChatInterface';
import { useSearchParams } from 'next/navigation';

export default function ChatPage() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get('q') || '';

  return (
    <div className="flex h-screen flex-col">
      <Header />
      <ChatInterface initialQuery={initialQuery} />
    </div>
  );
}


