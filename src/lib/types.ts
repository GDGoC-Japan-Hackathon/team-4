export type Person = {
  id: string;
  name: string;
  avatarUrl: string;
};

export type Emotion = 'positive' | 'neutral' | 'negative';

export type Conversation = {
  id: string;
  personId: string;
  date: string; // YYYY-MM-DD
  content: string;
  summary: string;
  tags: string[];
  emotion: Emotion;
  notes?: string;
  sentiment: string; // for AI
};
