
export interface InsightContext {
  respondent_id: string;
  timestamp: string;
  text: string;
  sentiment_score: number;
}

export interface FlashInsight {
  id: string;
  theme: string;
  point: string;
  source_ids: string[];
  context_entries: InsightContext[]; // Structured evidence
}

export interface RoadmapItem {
  task: string;
  completed: boolean;
}

export interface SentimentMetrics {
  score: number;
  label: 'Critical' | 'Warning' | 'Neutral' | 'Positive' | 'Optimal';
}

export interface FlashReportResult {
  report_id: string;
  title: string;
  intent_label: string;
  summary: string;
  depth: 'bolt' | 'standard' | 'deep';
  insights: FlashInsight[];
  sentiment_metrics: SentimentMetrics;
  key_themes: string[];
  roadmap: RoadmapItem[];
  immediate_action: string;
}

export enum AppState {
  IDLE = 'IDLE',
  PROCESSING = 'PROCESSING',
  RESULT = 'RESULT'
}

export interface HistoryItem {
  id: string;
  timestamp: number;
  report: FlashReportResult;
}
