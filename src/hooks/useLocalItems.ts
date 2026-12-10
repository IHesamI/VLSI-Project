import { useState, useEffect, useCallback, useRef } from 'react';
import type { localItems } from '../utils/types';
// import type { localItems } from './';

const STORAGE_KEY = 'savedExamples';

export function useLocalItems() {
    const [savedItems, setSavedItems] = useState<localItems[]>([]);
    const isAfterInit = useRef(false);
    // Load from localStorage on mount
    useEffect(() => {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                console.error(parsed);
                if (Array.isArray(parsed)) setSavedItems(parsed);
            }
        } catch (err) {
            console.error('Failed to read saved examples from localStorage:', err);
        }
        isAfterInit.current = true;
    }, []);

    //   Persist whenever items change
    useEffect(() => {
        try {
            if (isAfterInit.current)
                localStorage.setItem(STORAGE_KEY, JSON.stringify(savedItems));
        } catch (err) {
            console.error('Failed to save examples to localStorage:', err);
        }
    }, [savedItems]);

    const addItem = useCallback((item: localItems) => {
        setSavedItems((prev) => [...prev, item]);
    }, []);

    const removeItem = useCallback((index: number) => {
        setSavedItems((prev) => prev.filter((_, i) => i !== index));
    }, []);

    const clearAll = useCallback(() => {
        setSavedItems([]);
    }, []);

    return { savedItems, addItem, removeItem, clearAll };
}