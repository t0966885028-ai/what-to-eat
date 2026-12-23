import { useCallback } from 'react';
import { DEFAULT_RESTAURANTS, getNextColor } from '../data/defaults';
import type { RestaurantOption, SpinHistoryItem } from '../types/restaurant';
import { useLocalStorage } from './useLocalStorage';

const RESTAURANTS_STORAGE_KEY = 'what-to-eat:restaurants:v1';
const HISTORY_STORAGE_KEY = 'what-to-eat:history:v1';
const SOUND_STORAGE_KEY = 'what-to-eat:sound:v1';
const MAX_HISTORY_ITEMS = 6;

function isValidRestaurantArray(value: unknown): value is RestaurantOption[] {
  if (!Array.isArray(value)) return false;
  return value.every(
    (item) =>
      typeof item === 'object' &&
      item !== null &&
      typeof (item as RestaurantOption).id === 'string' &&
      typeof (item as RestaurantOption).name === 'string' &&
      typeof (item as RestaurantOption).emoji === 'string' &&
      typeof (item as RestaurantOption).color === 'string'
  );
}

function isValidHistoryArray(value: unknown): value is SpinHistoryItem[] {
  if (!Array.isArray(value)) return false;
  return value.every(
    (item) =>
      typeof item === 'object' &&
      item !== null &&
      typeof (item as SpinHistoryItem).id === 'string' &&
      typeof (item as SpinHistoryItem).name === 'string' &&
      typeof (item as SpinHistoryItem).emoji === 'string' &&
      typeof (item as SpinHistoryItem).spunAt === 'number'
  );
}

function isBoolean(value: unknown): value is boolean {
  return typeof value === 'boolean';
}

export interface AddRestaurantResult {
  ok: boolean;
  error?: string;
}

export function useRestaurants() {
  const [restaurants, setRestaurants] = useLocalStorage<RestaurantOption[]>(
    RESTAURANTS_STORAGE_KEY,
    DEFAULT_RESTAURANTS,
    isValidRestaurantArray
  );

  const [history, setHistory] = useLocalStorage<SpinHistoryItem[]>(
    HISTORY_STORAGE_KEY,
    [],
    isValidHistoryArray
  );

  const [soundEnabled, setSoundEnabled] = useLocalStorage<boolean>(
    SOUND_STORAGE_KEY,
    true,
    isBoolean
  );

  const addRestaurant = useCallback(
    (rawName: string, emoji: string): AddRestaurantResult => {
      const name = rawName.trim();
      if (!name) {
        return { ok: false, error: '請先輸入餐廳或餐點名稱喔！' };
      }
      if (name.length > 16) {
        return { ok: false, error: '名稱最多 16 個字，短一點比較好放進轉盤～' };
      }
      const isDuplicate = restaurants.some(
        (item) => item.name.toLowerCase() === name.toLowerCase()
      );
      if (isDuplicate) {
        return { ok: false, error: `「${name}」已經在清單裡囉！` };
      }

      const newOption: RestaurantOption = {
        id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name,
        emoji: emoji || '🍽️',
        color: getNextColor(
          restaurants.length,
          restaurants.map((item) => item.color)
        ),
      };

      setRestaurants((prev) => [...prev, newOption]);
      return { ok: true };
    },
    [restaurants, setRestaurants]
  );

  const deleteRestaurant = useCallback(
    (id: string) => {
      setRestaurants((prev) => prev.filter((item) => item.id !== id));
    },
    [setRestaurants]
  );

  const resetDefaults = useCallback(() => {
    setRestaurants(DEFAULT_RESTAURANTS);
  }, [setRestaurants]);

  const recordHistory = useCallback(
    (option: RestaurantOption) => {
      const entry: SpinHistoryItem = {
        id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: option.name,
        emoji: option.emoji,
        spunAt: Date.now(),
      };
      setHistory((prev) => [entry, ...prev].slice(0, MAX_HISTORY_ITEMS));
    },
    [setHistory]
  );

  const clearHistory = useCallback(() => {
    setHistory([]);
  }, [setHistory]);

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => !prev);
  }, [setSoundEnabled]);

  return {
    restaurants,
    history,
    soundEnabled,
    addRestaurant,
    deleteRestaurant,
    resetDefaults,
    recordHistory,
    clearHistory,
    toggleSound,
  };
}
