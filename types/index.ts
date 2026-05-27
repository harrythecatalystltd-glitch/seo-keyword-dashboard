export interface SerpResult {
  position: number;
  title: string;
  url: string;
  domain: string;
  displayedUrl?: string;
  snippet?: string;
}

export interface PAA {
  question: string;
  snippet?: string;
}

export type DifficultyLabel = 'green' | 'orange' | 'red';

export interface DifficultyScore {
  score: number;
  label: DifficultyLabel;
  verdict: string;
  explanation: string;
}

export type HeadlineLabel = 'Quick Win' | 'Medium Term' | 'Long Game';

export interface HeadlineSuggestion {
  headline: string;
  label: HeadlineLabel;
  explanation: string;
  angle: string;
}

export interface KeywordAnalysis {
  keyword: string;
  difficulty: DifficultyScore;
  serpResults: SerpResult[];
  paaQuestions: PAA[];
  headlines: HeadlineSuggestion[];
}

export interface GSCKeyword {
  query: string;
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
}

export interface GSCPage {
  page: string;
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
}

export interface GSCTrend {
  date: string;
  position: number;
  clicks: number;
  impressions: number;
}

export interface GA4Trend {
  date: string;
  sessions: number;
  users: number;
  conversions: number;
}

export interface GA4Page {
  page: string;
  sessions: number;
  users: number;
  conversions: number;
}

export interface GA4Source {
  source: string;
  medium: string;
  sessions: number;
  conversions: number;
}

export interface GA4Overview {
  totals: {
    sessions: number;
    users: number;
    conversions: number;
    conversionRate: number;
  };
  trend: GA4Trend[];
  topPages: GA4Page[];
  sources: GA4Source[];
}
