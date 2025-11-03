
import { useState, useEffect, Dispatch, SetStateAction } from 'react';

function getValue<T,>(key: string, initialValue: T | (() => T)): T {
    const savedValue = JSON.parse(localStorage.getItem(key) || 'null');
    if (savedValue !== null) {
        // Revive dates
        if(Array.isArray(savedValue)) {
            return savedValue.map(item => {
                if(item.createdAt) item.createdAt = new Date(item.createdAt);
                return item;
            }) as T;
        }
        return savedValue;
    }

    if (initialValue instanceof Function) {
        return initialValue();
    }
    return initialValue;
}


export function useLocalStorage<T,>(key: string, initialValue: T | (() => T)) {
  const [value, setValue] = useState<T>(() => {
    return getValue(key, initialValue);
  });

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);

  // FIX: Use imported Dispatch and SetStateAction types.
  return [value, setValue] as [T, Dispatch<SetStateAction<T>>];
}