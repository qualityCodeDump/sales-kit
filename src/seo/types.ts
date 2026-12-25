export interface FaqItem {
  question: string;
  answer: string;
}

export interface ToolSeoContent {
  about: string;
  howToUse: string[];
  faqs: FaqItem[];
}
