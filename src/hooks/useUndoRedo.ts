import { useState, useRef, useCallback } from 'react';

interface UseUndoRedoOptions<T> {
  maxHistory?: number;
  onSave?: (data: T) => void;
}

interface UseUndoRedoReturn<T> {
  history: T[];
  historyIndex: number;
  canUndo: boolean;
  canRedo: boolean;
  saveToHistory: (data: T) => void;
  undo: () => T | null;
  redo: () => T | null;
  isUndoRedoOperation: () => boolean;
}

export function useUndoRedo<T>(
  initialState: T,
  options: UseUndoRedoOptions<T> = {}
): UseUndoRedoReturn<T> {
  const { maxHistory = 50, onSave } = options;

  const [history, setHistory] = useState<T[]>([initialState]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const isUndoRedoRef = useRef(false);

  const saveToHistory = useCallback((data: T) => {
    // 如果是撤销/重做操作，不保存历史记录
    if (isUndoRedoRef.current) return;

    setHistory(prev => {
      // 删除当前索引之后的历史记录
      const newHistory = prev.slice(0, historyIndex + 1);
      // 添加新状态（深拷贝）
      newHistory.push(JSON.parse(JSON.stringify(data)));

      // 限制历史记录数量
      if (newHistory.length > maxHistory) {
        newHistory.shift();
        setHistoryIndex(prevIndex => prevIndex - 1);
      }

      return newHistory;
    });

    setHistoryIndex(prev => prev + 1);
    onSave?.(data);
  }, [historyIndex, maxHistory, onSave]);

  const undo = useCallback((): T | null => {
    if (historyIndex <= 0) return null;

    isUndoRedoRef.current = true;
    const newIndex = historyIndex - 1;
    setHistoryIndex(newIndex);
    const data = JSON.parse(JSON.stringify(history[newIndex]));

    // 重置标志
    setTimeout(() => {
      isUndoRedoRef.current = false;
    }, 100);

    return data;
  }, [history, historyIndex]);

  const redo = useCallback((): T | null => {
    if (historyIndex >= history.length - 1) return null;

    isUndoRedoRef.current = true;
    const newIndex = historyIndex + 1;
    setHistoryIndex(newIndex);
    const data = JSON.parse(JSON.stringify(history[newIndex]));

    // 重置标志
    setTimeout(() => {
      isUndoRedoRef.current = false;
    }, 100);

    return data;
  }, [history, historyIndex]);

  const isUndoRedoOperation = useCallback(() => {
    return isUndoRedoRef.current;
  }, []);

  return {
    history,
    historyIndex,
    canUndo: historyIndex > 0,
    canRedo: historyIndex < history.length - 1,
    saveToHistory,
    undo,
    redo,
    isUndoRedoOperation,
  };
}
