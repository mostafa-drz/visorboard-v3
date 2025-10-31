import { NextRequest } from 'next/server';
import { adminDb } from '@/lib/firebase/admin';
import { FieldValue } from 'firebase-admin/firestore';

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const { userId, threadId } = body;

    if (!userId || !threadId) {
      return new Response(
        JSON.stringify({ error: 'userId and threadId are required' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Update session with thread ID
    const sessionRef = adminDb.collection('users').doc(userId).collection('session').doc('current');

    await sessionRef.update({
      thread_id: threadId,
      updated_at: FieldValue.serverTimestamp(),
    });

    return new Response(
      JSON.stringify({ success: true }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error updating session:', error);
    return new Response(
      JSON.stringify({ error: 'Failed to update session' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
