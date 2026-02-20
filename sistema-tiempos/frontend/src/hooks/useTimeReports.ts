import { useState, useEffect } from 'react';
import { timeReportsApi } from '../services/api';
import type { TimeReport } from '../types';

export const useTimeReports = (filters?: {
  status?: string;
  startDate?: string;
  endDate?: string;
}) => {
  const [reports, setReports] = useState<TimeReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const fetchReports = async () => {
      try {
        setLoading(true);
        const data = await timeReportsApi.getAll(filters);
        setReports(data);
        setError(null);
      } catch (err) {
        setError(err as Error);
      } finally {
        setLoading(false);
      }
    };

    fetchReports();
  }, [filters?.status, filters?.startDate, filters?.endDate]);

  const refetch = async () => {
    try {
      setLoading(true);
      const data = await timeReportsApi.getAll(filters);
      setReports(data);
      setError(null);
    } catch (err) {
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  return { reports, loading, error, refetch };
};
