import { useCallback, useState } from 'react';

type Validator<T> = (value: unknown) => value is T;

/**
 * 安全封裝 localStorage，處理無痕模式、儲存空間上限與損壞 JSON 的情況。
 */
export function useLocalStorage<T>(
  key: string,
  initialValue: T,
  validator?: Validator<T>
): [T, (value: T | ((prev: T) => T)) => void] {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      if (typeof window === 'undefined') return initialValue;
      const raw = window.localStorage.getItem(key);
      if (raw === null) return initialValue;
      const parsed: unknown = JSON.parse(raw);
      if (validator && !validator(parsed)) return initialValue;
      return parsed as T;
    } catch {
      return initialValue;
    }
  });

  const setValue = useCallback(
    (value: T | ((prev: T) => T)) => {
      setStoredValue((prev) => {
        const nextValue = value instanceof Function ? value(prev) : value;
        try {
          window.localStorage.setItem(key, JSON.stringify(nextValue));
        } catch {
          // 忽略寫入失敗（例如隱私模式或配額已滿）
        }
        return nextValue;
      });
    },
    [key]
  );

  return [storedValue, setValue];
}
