'use client';

import { Suspense } from 'react';
import { Header } from '@/components/layout/Header';
import { ChatInterface } from '@/components/chat/ChatInterface';
import { useSearchParams } from 'next/navigation';

function ChatWithParams() {
  const searchParams = useSearchParams();
  const query = searchParams.get('q') || '';
  const category = searchParams.get('category');

  // Enrich initial query with category context if present
  let initialQuery = query;
  if (category && query) {
    // Add category context to the message so AI understands user's browsing context
    initialQuery = `${query}\n\n[Context: User is browsing ${category} category]`;
  }

  return <ChatInterface initialQuery={initialQuery} />;
}

export default function ChatPage() {
  return (
    <div className="flex h-screen flex-col">
      <Header />
      <Suspense fallback={<div className="flex-1" />}>
        <ChatWithParams />
      </Suspense>
    </div>
  );
}


