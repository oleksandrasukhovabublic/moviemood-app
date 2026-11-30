import { renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useDebounce } from './useDebounce';

describe('useDebounce', () => {
  it('одразу повертає початкове значення', () => {
    const { result } = renderHook(() => useDebounce('a', 20));
    expect(result.current).toBe('a');
  });

  it('оновлює значення лише після затримки', async () => {
    const { result, rerender } = renderHook((props) => useDebounce(props.value, 30), {
      initialProps: { value: 'a' },
    });

    rerender({ value: 'b' });
    expect(result.current).toBe('a');

    await waitFor(() => expect(result.current).toBe('b'));
  });

  it('працює з об’єктами', async () => {
    const { result, rerender } = renderHook((props) => useDebounce(props.value, 20), {
      initialProps: { value: { page: 1 } },
    });

    rerender({ value: { page: 2 } });

    await waitFor(() => expect(result.current).toEqual({ page: 2 }));
  });
});
