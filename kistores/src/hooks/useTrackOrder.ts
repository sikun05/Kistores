// src/hooks/useTrackOrder.ts

import { useState, useCallback } from 'react';
import { trackOrder } from '@/api/client';
import type { OrderStatusResponse } from '@/types';

interface UseTrackOrderResult {
  order: OrderStatusResponse | null;
  loading: boolean;
  error: string | null;
  track: (ref: string) => Promise<void>;
}

export function useTrackOrder(): UseTrackOrderResult {
  const [order, setOrder] = useState<OrderStatusResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const track = useCallback(async (ref: string) => {
    setLoading(true);
    setError(null);
    try {
      const data = await trackOrder(ref);
      setOrder(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Order not found');
    } finally {
      setLoading(false);
    }
  }, []);

  return { order, loading, error, track };
}
