
import { useState, useCallback } from 'react';
import { AppState, FlashReportResult, HistoryItem, FlashInsight } from './types';
import { apiService } from './apiService';

export const useFlash = () => {
  const [state, setState] = useState<AppState>(AppState.IDLE);
  const [input, setInput] = useState('');
  const [depth, setDepth] = useState<'bolt' | 'standard' | 'deep'>('standard');
  const [report, setReport] = useState<FlashReportResult | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [activeInsight, setActiveInsight] = useState<FlashInsight | null>(null);
  const [loading, setLoading] = useState(false);

  const initializeSynthesis = useCallback(async () => {
    if (!input.trim()) return;
    
    setLoading(true);
    setState(AppState.PROCESSING);
    
    try {
      const result = await apiService.fetchSynthesis(input, depth);
      setReport(result);
      setHistory(prev => [{ 
        id: result.report_id, 
        timestamp: Date.now(), 
        report: result 
      }, ...prev]);
      setState(AppState.RESULT);
    } catch (err) {
      console.error("Synthesis Failed:", err);
      setState(AppState.IDLE);
    } finally {
      setLoading(false);
    }
  }, [input, depth]);

  const loadArchive = useCallback((item: HistoryItem) => {
    setReport(item.report);
    setDepth(item.report.depth);
    setState(AppState.RESULT);
  }, []);

  const reset = useCallback(() => {
    setState(AppState.IDLE);
    setReport(null);
    setInput('');
  }, []);

  return {
    state,
    input,
    depth,
    report,
    history,
    activeInsight,
    loading,
    setInput,
    setDepth,
    setActiveInsight,
    initializeSynthesis,
    loadArchive,
    reset
  };
};
