import { describe, it, expect } from 'vitest';
import { parseSSE } from './chatApi';

describe('SSE Parser', () => {
  it('parses a standard chunk frame', () => {
    const frame = "event: chunk\ndata: {\"text\":\"Hello\"}";
    const result = parseSSE(frame);
    expect(result).toEqual({
      event: 'chunk',
      data: { text: 'Hello' }
    });
  });

  it('parses a start frame', () => {
    const frame = "event: start\ndata: {\"messageId\":\"12345\"}";
    const result = parseSSE(frame);
    expect(result).toEqual({
      event: 'start',
      data: { messageId: '12345' }
    });
  });

  it('handles missing event (defaults to message)', () => {
    const frame = "data: {\"test\":true}";
    const result = parseSSE(frame);
    expect(result).toEqual({
      event: 'message',
      data: { test: true }
    });
  });

  it('handles non-JSON data safely', () => {
    const frame = "event: error\ndata: Server crashed";
    const result = parseSSE(frame);
    expect(result).toEqual({
      event: 'error',
      data: "Server crashed"
    });
  });

  it('returns null for empty frame', () => {
    expect(parseSSE("")).toBeNull();
  });
});
