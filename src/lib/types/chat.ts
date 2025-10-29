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
