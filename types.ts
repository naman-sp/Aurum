
export enum Trend {
  UP = 'UP',
  DOWN = 'DOWN',
  NEUTRAL = 'NEUTRAL'
}

export interface Commodity {
  id: string;
  name: string;
  symbol: string;
  category: 'Bullion' | 'Energy' | 'Base Metals' | 'Agro';
  price: number;
  change: number;
  changePercent: number;
  high: number;
  low: number;
  unit: string;
  lastUpdated: number; // Timestamp of last real fetch
}

export interface NewsItem {
  title: string;
  source: string;
  url: string;
}

export interface AIAnalysis {
  summary: string;
  sentiment: 'Bullish' | 'Bearish' | 'Neutral';
  keyDrivers: string[];
  sources: NewsItem[];
}

export interface UserProfile {
  name: string;
  email: string;
  phone: string;
  company: string;
  favorites: string[];
  isPremium: boolean; // Controls access to News
}

export interface AnalyticsEvent {
  eventName: string;
  properties?: Record<string, any>;
  timestamp: number;
}
