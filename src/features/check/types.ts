export type Urgency = 'low' | 'medium' | 'high' | 'emergency';

export type ChatRole = 'user' | 'assistant';

export type ChatAttachment = {
  uri: string;
  mimeType?: string;
};

export type ChatMessage = {
  id: string;
  role: ChatRole;
  content: string;
  attachmentUri?: string;
  createdAt: string;
};

export type AssessResult = {
  summary: string;
  urgency: Urgency;
  selfCare: string[];
  specialtyId: string;
  redFlags: string[];
  doctorNote: string;
};

export type AssessPayload = {
  memberId: string;
  messages: { role: ChatRole; content: string }[];
  attachments: ChatAttachment[];
  locale: 'en' | 'ar';
  context?: {
    age?: number | null;
    gender?: string;
    allergies?: string[];
    hydrationMl?: number;
    hydrationGoalMl?: number;
  };
};

export type AssessStreamEvent =
  | { type: 'token'; text: string }
  | { type: 'followUp'; questions: string[]; quickReplies: string[] }
  | { type: 'result'; result: AssessResult }
  | { type: 'done' };

export type AssessmentHistoryItem = {
  id: string;
  memberId: string;
  memberName: string;
  summary: string;
  urgency: Urgency;
  specialtyId: string;
  createdAt: string;
};

export type ConcernKey = 'fever' | 'headache' | 'back' | 'rash';
