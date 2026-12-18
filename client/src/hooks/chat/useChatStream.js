import { useState, useRef, useCallback } from 'react';
import { parseSSE } from '../../services/chatApi';

export function useChatStream() {
  const [isStreaming, setIsStreaming] = useState(false);
  const abortControllerRef = useRef(null);

  const stopStream = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
  }, []);

  const streamMessage = useCallback(async ({ url, body, onStart, onChunk, onDone, onError }) => {
    setIsStreaming(true);
    abortControllerRef.current = new AbortController();

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'text/event-stream',
          
        },
        body: JSON.stringify(body),
        signal: abortControllerRef.current.signal,
        credentials: 'include'
      });

      if (!response.ok || !response.body) {
        let message = `Request failed (${response.status})`;
        try {
          const errBody = await response.json();
          if (errBody?.message) message = errBody.message;
        } catch {
          // Ignore non-JSON error responses
        }
        throw new Error(message);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const parts = buffer.split('\n\n');
        
        // The last part might be incomplete
        buffer = parts.pop() || '';

        for (const frame of parts) {
          // Ignore keep-alive
          if (frame.trim() === ': keep-alive' || !frame.trim()) continue;

          const evt = parseSSE(frame);
          if (!evt) continue;

          if (evt.event === 'start') {
            if (onStart) onStart(evt.data);
          } else if (evt.event === 'chunk') {
            if (onChunk) onChunk(evt.data.text);
          } else if (evt.event === 'done') {
            if (onDone) onDone(evt.data);
          } else if (evt.event === 'error') {
            throw new Error(evt.data.message || 'Stream error');
          }
        }
      }

    } catch (err) {
      if (err.name === 'AbortError') {
        // User manually aborted
        if (onDone) onDone({ interrupted: true });
      } else {
        if (onError) onError(err);
      }
    } finally {
      setIsStreaming(false);
      abortControllerRef.current = null;
    }
  }, []);

  return { streamMessage, stopStream, isStreaming };
}

