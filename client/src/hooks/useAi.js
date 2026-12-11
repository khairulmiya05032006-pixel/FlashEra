import { useState } from 'react';
import { aiApi } from '../services/aiApi';

export const useAi = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const request = async (apiMethod, data) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await aiApi[apiMethod](data);
      if (response.data && response.data.success) {
        return response.data.data;
      }
      throw new Error(response.data?.message || 'AI request failed');
    } catch (err) {
      let msg = err.response?.data?.message || err.message || 'AI request failed';
      // Normalize specific status codes as per spec
      if (err.response?.status === 429) {
        msg = 'Too many requests. Wait a moment.';
      } else if (err.response?.status === 504) {
        msg = 'AI request timed out. Try again.';
      } else if (err.response?.status >= 500) {
        msg = err.response?.data?.message || 'Server error during AI operation.';
      }
      setError(msg);
      throw new Error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return { request, isLoading, error, setError };
};
