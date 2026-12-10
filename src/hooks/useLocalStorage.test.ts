import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { useLocalStorage } from './useLocalStorage';

beforeEach(() => {
  window.localStorage.clear();
});

describe('useLocalStorage - read and write', () => {
  it('returns initialValue when localStorage is empty', () => {
    const { result } = renderHook(() => useLocalStorage('test-key', ['Minsk']));
    expect(result.current[0]).toEqual(['Minsk']);
  });

  it('reads an already saved value from localStorage', () => {
    window.localStorage.setItem('test-key', JSON.stringify(['Minsk', 'Brest']));

    const { result } = renderHook(() => useLocalStorage('test-key', ['Minsk']));
    expect(result.current[0]).toEqual(['Minsk', 'Brest']);
  });

  it('updates state and writes new value to localStorage', () => {
    const { result } = renderHook(() => useLocalStorage('test-key', 'Minsk'));

    act(() => {
      result.current[1]('Grodno');
    });

    expect(result.current[0]).toBe('Grodno');
    expect(window.localStorage.getItem('test-key')).toBe(JSON.stringify('Grodno'));
  });
});

describe('useLocalStorage - edge cases and sync', () => {
  it('returns initialValue when stored JSON is invalid', () => {
    window.localStorage.setItem('test-key', '{bad-json');

    const { result } = renderHook(() => useLocalStorage('test-key', ['Minsk']));
    expect(result.current[0]).toEqual(['Minsk']);
  });

  it('updates state when storage event is dispatched from another tab', () => {
    const { result } = renderHook(() => useLocalStorage('test-key', ['Minsk']));

    act(() => {
      window.dispatchEvent(
        new StorageEvent('storage', {
          key: 'test-key',
          newValue: JSON.stringify(['Minsk', 'Vitebsk']),
        }),
      );
    });

    expect(result.current[0]).toEqual(['Minsk', 'Vitebsk']);
  });
});
