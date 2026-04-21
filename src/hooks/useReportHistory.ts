import { useState, useCallback } from 'react';
import { ReportData, ColorScheme } from '@/lib/report-types';

export interface HistoryItem {
  id: string;
  title: string;
  department: string;
  period: string;
  createdAt: string;
  reportData: ReportData;
  schemeId: string;
  bannerImage: string | null;
}

const HISTORY_KEY = 'weeklyReportHistory';
const MAX_HISTORY_ITEMS = 50;

export function useReportHistory() {
  const [history, setHistory] = useState<HistoryItem[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      return JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
    } catch {
      return [];
    }
  });

  const saveToHistory = useCallback((
    reportData: ReportData,
    scheme: ColorScheme,
    bannerImage: string | null
  ): void => {
    const newItem: HistoryItem = {
      id: Date.now().toString(),
      title: reportData.title || '未命名周报',
      department: reportData.department || '',
      period: reportData.period || '',
      createdAt: new Date().toISOString(),
      reportData: JSON.parse(JSON.stringify(reportData)),
      schemeId: scheme.id,
      bannerImage,
    };

    setHistory(prev => {
      const updated = [newItem, ...prev].slice(0, MAX_HISTORY_ITEMS);
      localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const deleteHistoryItem = useCallback((id: string): void => {
    setHistory(prev => {
      const updated = prev.filter(item => item.id !== id);
      localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const clearHistory = useCallback((): void => {
    setHistory([]);
    localStorage.removeItem(HISTORY_KEY);
  }, []);

  const refreshHistory = useCallback((): void => {
    if (typeof window === 'undefined') return;
    try {
      const data = JSON.parse(localStorage.getItem(HISTORY_KEY) || '[]');
      setHistory(data);
    } catch {
      setHistory([]);
    }
  }, []);

  return {
    history,
    saveToHistory,
    deleteHistoryItem,
    clearHistory,
    refreshHistory,
  };
}
