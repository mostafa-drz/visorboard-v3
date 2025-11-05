import { Message } from './chat';

export interface QuotationRequest {
  id: string;
  service_ids: string[];
  service_names: string[];
  contact_name: string;
  contact_email: string;
  contact_phone?: string;
  message: string;
  status: 'pending' | 'quoted' | 'completed' | 'cancelled';
  created_at: Date;
  updated_at: Date;
}

export interface SearchSession {
  id: string;
  user_id: string;

  // OpenAI Integration (for Milestone 3)
  thread_id: string | null;

  // Conversation State
  messages: Message[];

  // Package Selection
  selected_service_ids: string[];

  // Quotation Requests
  quotation_request_ids: string[];

  // Metadata
  created_at: Date;
  updated_at: Date;
}
