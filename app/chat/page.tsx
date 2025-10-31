'use client';

import { Suspense } from 'react';
import { Header } from '@/components/layout/Header';
import { ChatInterface } from '@/components/chat/ChatInterface';
import { useSearchParams } from 'next/navigation';

function ChatWithParams() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get('q') || '';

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


