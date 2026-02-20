import { useState, useEffect } from 'react';
import { approvalsApi } from '../services/api';
import type { TimeReport } from '../types';

export const usePendingApprovals = () => {
  const [pendingReports, setPendingReports] = useState<TimeReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const fetchPending = async () => {
      try {
        setLoading(true);
        const data = await approvalsApi.getPending();
        setPendingReports(data);
        setError(null);
      } catch (err) {
        setError(err as Error);
      } finally {
        setLoading(false);
      }
    };

    fetchPending();
  }, []);

  const refetch = async () => {
    try {
      setLoading(true);
      const data = await approvalsApi.getPending();
      setPendingReports(data);
      setError(null);
    } catch (err) {
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  const approve = async (id: string) => {
    try {
      await approvalsApi.approve(id);
      await refetch();
    } catch (err) {
      throw err;
    }
  };

  const reject = async (id: string, reason: string) => {
    try {
      await approvalsApi.reject(id, reason);
      await refetch();
    } catch (err) {
      throw err;
    }
  };

  const returnForCorrection = async (id: string, comments: string) => {
    try {
      await approvalsApi.returnForCorrection(id, comments);
      await refetch();
    } catch (err) {
      throw err;
    }
  };

  return {
    pendingReports,
    loading,
    error,
    refetch,
    approve,
    reject,
    returnForCorrection
  };
};
