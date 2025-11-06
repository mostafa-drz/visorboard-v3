export type MessageRole = 'user' | 'assistant';

export interface Message {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: Date;
}

export interface QuickReply {
  label: string;
  value: string;
}

export interface ChatQuestion {
  id: string;
  text: string;
  options: QuickReply[];
}

export interface Package {
  id: string;
  name: string;
  category: string;
  tier?: string;
  description: string;
  cost: string;
  service_type?: 'freelance' | 'fractional' | 'ai-assistant' | 'tool-implementation' | 'bundle';
  status: 'active' | 'draft' | 'archived';
  order?: number;
  created_at: Date;
  updated_at: Date;
}

export interface AnonymousChatState {
  messages: Message[];
  currentStep: 'initial' | 'q1' | 'q2' | 'q3' | 'packages';
  selectedPackages: string[];
  answers: {
    q1?: string;
    q2?: string;
    q3?: string;
  };
}
