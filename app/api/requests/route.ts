import { NextRequest } from 'next/server';
import { adminDb } from '@/lib/firebase/admin';
import { FieldValue } from 'firebase-admin/firestore';

export async function POST(req: NextRequest) {
  try {
    let text: string;
    try {
      text = await req.text();
    } catch {
      return new Response(JSON.stringify({ error: 'Invalid request body' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    let body: unknown;
    try {
      body = JSON.parse(text || '{}');
    } catch {
      return new Response(JSON.stringify({ error: 'Invalid JSON body' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const { userId, serviceIds, contact, message } = body as {
      userId?: string;
      serviceIds?: string[];
      contact?: { name?: string; email?: string; phone?: string };
      message?: string;
    };

    if (!userId || !Array.isArray(serviceIds) || serviceIds.length === 0 || !contact?.email) {
      return new Response(
        JSON.stringify({ error: 'userId, serviceIds[], contact.email are required' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const docRef = await adminDb.collection('users').doc(userId).collection('quotation_requests').add({
      service_ids: serviceIds,
      contact_name: contact.name || '',
      contact_email: contact.email,
      contact_phone: contact.phone || '',
      message: message || '',
      status: 'pending',
      created_at: FieldValue.serverTimestamp(),
      updated_at: FieldValue.serverTimestamp(),
    });

    return new Response(
      JSON.stringify({ id: docRef.id, status: 'pending' }),
      { status: 201, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error creating quotation request:', error);
    return new Response(
      JSON.stringify({ error: 'Failed to create request' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}


