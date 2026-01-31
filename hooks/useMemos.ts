import { useState, useEffect, useCallback, useRef } from 'react';
import { Memo } from '@/types';
import { getMemoByDate, saveMemo, deleteMemo, getDatesWithMemos } from '@/db/database';

const AUTO_SAVE_DELAY = 1000; // 1秒後に自動保存

export function useMemo(date: string) {
  const [memo, setMemo] = useState<Memo | null>(null);
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSavedContentRef = useRef<string>('');

  useEffect(() => {
    loadMemo();
    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, [date]);

  const loadMemo = useCallback(async () => {
    setLoading(true);
    const existingMemo = await getMemoByDate(date);
    setMemo(existingMemo);
    const initialContent = existingMemo?.content || '';
    setContent(initialContent);
    lastSavedContentRef.current = initialContent;
    setLoading(false);
  }, [date]);

  const saveContent = useCallback(async (newContent: string) => {
    if (newContent === lastSavedContentRef.current) return;

    setSaving(true);
    if (newContent.trim() === '') {
      await deleteMemo(date);
      setMemo(null);
      lastSavedContentRef.current = '';
    } else {
      const savedMemo = await saveMemo(date, newContent);
      setMemo(savedMemo);
      lastSavedContentRef.current = newContent;
    }
    setSaving(false);
  }, [date]);

  const updateContent = useCallback((newContent: string) => {
    setContent(newContent);

    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    saveTimeoutRef.current = setTimeout(() => {
      saveContent(newContent);
    }, AUTO_SAVE_DELAY);
  }, [saveContent]);

  const forceSync = useCallback(async () => {
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }
    await saveContent(content);
  }, [content, saveContent]);

  return {
    memo,
    content,
    updateContent,
    loading,
    saving,
    forceSync,
  };
}

export function useMonthMemos(year: number, month: number) {
  const [datesWithMemos, setDatesWithMemos] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  const loadDates = useCallback(async () => {
    setLoading(true);
    const dates = await getDatesWithMemos(year, month);
    setDatesWithMemos(dates);
    setLoading(false);
  }, [year, month]);

  useEffect(() => {
    loadDates();
  }, [loadDates]);

  return {
    datesWithMemos,
    loading,
    refresh: loadDates,
  };
}
