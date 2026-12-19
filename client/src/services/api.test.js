import { describe, it, expect, vi, afterEach } from 'vitest';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe('api origin resolution', () => {
  it('defaults to relative /api and / when env vars are unset', async () => {
    vi.stubEnv('VITE_API_URL', '');
    vi.stubEnv('VITE_SOCKET_URL', '');
    const mod = await import('./api');

    expect(mod.API_BASE_URL).toBe('/api');
    expect(mod.SOCKET_URL).toBe('/');
    expect(mod.buildApiUrl('/documents/123/download')).toBe('/api/documents/123/download');
    expect(mod.buildApiUrl('/api/chat/conversations/1/messages')).toBe('/api/chat/conversations/1/messages');
  });

  it('normalizes Render backend origin with or without /api suffix and trailing slashes', async () => {
    vi.stubEnv('VITE_API_URL', 'https://flashera-api.onrender.com///');
    vi.stubEnv('VITE_SOCKET_URL', '');
    const mod = await import('./api');

    expect(mod.API_BASE_URL).toBe('https://flashera-api.onrender.com/api');
    expect(mod.SOCKET_URL).toBe('https://flashera-api.onrender.com');
    expect(mod.buildApiUrl('/api/chat/conversations/abc/messages')).toBe(
      'https://flashera-api.onrender.com/api/chat/conversations/abc/messages'
    );
    expect(mod.buildApiUrl('/documents/doc1/download')).toBe(
      'https://flashera-api.onrender.com/api/documents/doc1/download'
    );
  });

  it('respects explicit VITE_SOCKET_URL override and prepends https:// when omitted', async () => {
    vi.stubEnv('VITE_API_URL', 'api.flashera.app/api/');
    vi.stubEnv('VITE_SOCKET_URL', 'ws.flashera.app/');
    const mod = await import('./api');

    expect(mod.API_BASE_URL).toBe('https://api.flashera.app/api');
    expect(mod.SOCKET_URL).toBe('https://ws.flashera.app');
  });
});
