import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useAi } from '../src/hooks/useAi';
import { aiApi } from '../src/services/aiApi';

vi.mock('../src/services/aiApi', () => ({
  aiApi: {
    summarizeNote: vi.fn(),
  },
}));

describe('useAi Hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('handles 200 OK correctly', async () => {
    aiApi.summarizeNote.mockResolvedValueOnce({ data: { success: true, data: { summary: 'hello' } } });
    
    const { result } = renderHook(() => useAi());
    
    let res;
    await act(async () => {
      res = await result.current.request('summarizeNote', { content: 'test' });
    });
    
    expect(res).toEqual({ summary: 'hello' });
    expect(result.current.isLoading).toBe(false);
    expect(result.current.error).toBe(null);
  });

  it('handles 429 Too Many Requests correctly', async () => {
    const error = {
      response: {
        status: 429,
        data: { message: 'Rate limit exceeded' },
      },
    };
    aiApi.summarizeNote.mockRejectedValueOnce(error);
    
    const { result } = renderHook(() => useAi());
    
    await act(async () => {
      try {
        await result.current.request('summarizeNote', { content: 'test' });
      } catch (e) {
        expect(e.message).toBe('Too many requests. Wait a moment.');
      }
    });
    
    expect(result.current.error).toBe('Too many requests. Wait a moment.');
    expect(result.current.isLoading).toBe(false);
  });

  it('handles 500 Server Error correctly', async () => {
    const error = {
      response: {
        status: 500,
        data: { message: 'Server error during AI operation.' },
      },
    };
    aiApi.summarizeNote.mockRejectedValueOnce(error);
    
    const { result } = renderHook(() => useAi());
    
    await act(async () => {
      try {
        await result.current.request('summarizeNote', { content: 'test' });
      } catch (e) {
        expect(e.message).toBe('Server error during AI operation.');
      }
    });
    
    expect(result.current.error).toBe('Server error during AI operation.');
    expect(result.current.isLoading).toBe(false);
  });
});
