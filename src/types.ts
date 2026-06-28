export interface BotResponse {
  explanation: string;
  tips: string[];
  example: string;
  doAndDont: {
    do: string[];
    dont: string[];
  };
  learnMore: string;
  source: "predefined" | "ai" | "emergency";
}

export interface ChatMessage {
  id: string;
  sender: "user" | "bot";
  text: string;
  timestamp: string;
  structuredResponse?: BotResponse;
  feedback?: "helpful" | "not_helpful" | null;
}

export interface DatabaseLog {
  id: string;
  sessionId: string;
  userMessage: string;
  botResponse: BotResponse;
  timestamp: string;
  feedback: "helpful" | "not_helpful" | null;
}

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface PhishingTemplate {
  id: string;
  title: string;
  senderName: string;
  senderEmail: string;
  subject: string;
  body: string;
  isPhishing: boolean;
  redFlags: string[];
  explanation: string;
}
