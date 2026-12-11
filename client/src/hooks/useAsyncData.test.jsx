import { describe, expect, it, vi } from 'vitest';
import { act, renderHook, waitFor } from '@testing-library/react';
import useAsyncData from './useAsyncData';

describe('useAsyncData', () => {
  it('loads data and clears the loading flag', async () => {
    const load = vi.fn().mockResolvedValue({ value: 42 });
    const { result } = renderHook(() => useAsyncData(load));

    expect(result.current.loading).toBe(true);

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.data).toEqual({ value: 42 });
    expect(result.current.error).toBeNull();
  });

  it('captures loader errors', async () => {
    const failure = new Error('API unavailable');
    const load = vi.fn().mockRejectedValue(failure);
    const { result } = renderHook(() => useAsyncData(load));

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.error).toBe(failure);
    expect(result.current.data).toBeNull();
  });

  it('reloads data when reload is called', async () => {
    const load = vi
      .fn()
      .mockResolvedValueOnce({ value: 1 })
      .mockResolvedValueOnce({ value: 2 });
    const { result } = renderHook(() => useAsyncData(load));

    await waitFor(() => expect(result.current.data).toEqual({ value: 1 }));

    act(() => {
      result.current.reload();
    });

    await waitFor(() => expect(result.current.data).toEqual({ value: 2 }));
    expect(load).toHaveBeenCalledTimes(2);
  });
});
