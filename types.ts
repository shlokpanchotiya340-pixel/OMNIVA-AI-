
export enum UserState {
  GUEST = 'GUEST',
  LOGGED_IN = 'LOGGED_IN',
  PREMIUM = 'PREMIUM'
}

export enum AppFeature {
  CHAT = 'CHAT',
  IMAGE_GEN = 'IMAGE_GEN',
  PHOTO_EDIT = 'PHOTO_EDIT',
  PROMPT_GEN = 'PROMPT_GEN',
  CREATIVE_TOOLS = 'CREATIVE_TOOLS',
  MENTOR = 'MENTOR',
  PROFILE = 'PROFILE'
}

export interface UserProfile {
  name: string;
  email: string;
  language: string;
  preferences: {
    theme: 'dark' | 'light';
    tone: 'friendly' | 'professional' | 'technical';
  };
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
  imageUrl?: string;
  grounding?: any[];
  feedback?: 'positive' | 'negative' | null;
}

export interface Conversation {
  id: string;
  title: string;
  messages: ChatMessage[];
  lastUpdated: number;
}

export interface ImageOperation {
  id: string;
  type: 'generate' | 'edit';
  prompt: string;
  resultUrl?: string;
  status: 'pending' | 'completed' | 'failed';
}
