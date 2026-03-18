export type Person = {
  id: string;
  name: string;
  avatarUrl: string;
  aliases?: string[];
};

export type PersonMention = {
  id: string;
  name: string;
  aliases: string[];
  posts: DiaryPost[];
  photo?: string; // Base64 encoded image
  isHidden?: boolean;
  analysisSummary?: string;
  analysisCharacteristics?: string;
  analysisNextTopics?: string[];
  analysisUpdatedAt?: string;
  analysisPostCount?: number;
  analysisLatestPostAt?: number;
  analysisVersion?: number;
  createdAt: string;
  updatedAt: string;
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
  sentiment: string;
};

export type AIReply = {
  id: string;
  content: string;
  createdAt: string;
  timestamp?: number; // Unix timestamp in milliseconds
  isUser?: boolean;
  replies?: AIReply[];
  persona?: Persona;
};

export type Persona = {
  name: string;
  icon?: string;
  emoji?: string;
  attribute?: string;
  instruction?: string;
};

export type DiaryPost = {
  id: string;
  content: string;
  createdAt: string;
  timestamp?: number; // Unix timestamp in milliseconds
  mentions: string[];
  hashtags: string[];
  aiReplies: AIReply[];
  isAiPost?: boolean;
  persona?: Persona;
  suggestedMentions?: string[];
  suggestedHashtags?: string[];
};

export type Note = {
  id: string;
  hashtag: string;
  posts: DiaryPost[];
  createdAt: string;
  updatedAt: string;
};
