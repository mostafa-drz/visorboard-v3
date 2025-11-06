import { ChatQuestion, Package } from './types/chat';

export const mockQuestions: Record<string, ChatQuestion> = {
  q1: {
    id: 'q1',
    text: "Sure, we'd be happy to help with this. Before we get into it, can you share what stage you're currently in with your project?",
    options: [
      { label: "Haven't even started", value: 'not_started' },
      { label: 'Strategy', value: 'strategy' },
      { label: 'Prototype', value: 'prototype' },
      { label: 'MVP', value: 'mvp' },
    ],
  },
  q2: {
    id: 'q2',
    text: 'Great! And what is your primary goal for the next 3 months?',
    options: [
      { label: 'Launch MVP', value: 'launch_mvp' },
      { label: 'Grow user base', value: 'grow_users' },
      { label: 'Improve product', value: 'improve_product' },
      { label: 'Raise funding', value: 'raise_funding' },
    ],
  },
  q3: {
    id: 'q3',
    text: 'Perfect! What is your approximate monthly budget for this?',
    options: [
      { label: 'Under $5K', value: 'under_5k' },
      { label: '$5K - $15K', value: '5k_15k' },
      { label: '$15K - $30K', value: '15k_30k' },
      { label: 'Over $30K', value: 'over_30k' },
    ],
  },
};

export const mockPackages: Package[] = [
  {
    id: 'pkg-1',
    name: 'Product + Design',
    category: 'Product',
    tier: 'BESTSELLER',
    description:
      "We've got your workplace concierge. We help companies like yours achieve their mission.",
    cost: '$12,000/mo',
    status: 'active',
    created_at: new Date(),
    updated_at: new Date(),
  },
  {
    id: 'pkg-2',
    name: 'Marketing + Brand',
    category: 'Marketing',
    tier: 'NOW AVAILABLE',
    description:
      "We've got your workplace concierge. We help companies like yours achieve their mission.",
    cost: '$8,500/mo',
    status: 'active',
    created_at: new Date(),
    updated_at: new Date(),
  },
  {
    id: 'pkg-3',
    name: 'Growth + Scale',
    category: 'Growth',
    description:
      "We've got your workplace concierge. We help companies like yours achieve their mission.",
    cost: '$15,000/mo',
    status: 'active',
    created_at: new Date(),
    updated_at: new Date(),
  },
  {
    id: 'pkg-4',
    name: 'Recruitment',
    category: 'People',
    description:
      "We've got your workplace concierge. We help companies like yours achieve their mission.",
    cost: '$10,000/mo',
    status: 'active',
    created_at: new Date(),
    updated_at: new Date(),
  },
];
