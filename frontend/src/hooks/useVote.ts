import { useState, useEffect, useCallback } from 'react';
import type { VoteDetail, VoteResult } from '../types';
import * as voteApi from '../api/votes';

export function useVote(shortCode: string | undefined) {
  const [vote, setVote] = useState<VoteDetail | null>(null);
  const [result, setResult] = useState<VoteResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchVote = useCallback(async () => {
    if (!shortCode) return;
    setLoading(true);
    setError(null);
    try {
      const data = await voteApi.getVote(shortCode);
      setVote(data);
      if (data.has_voted) {
        try {
          const res = await voteApi.getVoteResults(shortCode);
          setResult(res);
        } catch {
          // creator might see results too
        }
      }
    } catch (err: unknown) {
      setError('Failed to load vote');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [shortCode]);

  useEffect(() => {
    fetchVote();
  }, [fetchVote]);

  const submit = useCallback(
    async (optionId: string) => {
      if (!shortCode) return;
      setSubmitting(true);
      setError(null);
      try {
        await voteApi.submitVote(shortCode, optionId);
        const res = await voteApi.getVoteResults(shortCode);
        setResult(res);
        setVote((prev) => prev ? { ...prev, has_voted: true, is_closed: prev.is_closed } : prev);
      } catch (err: unknown) {
        const axiosErr = err as { response?: { status?: number; data?: { detail?: string } } };
        if (axiosErr.response?.status === 409) {
          setError('You have already voted on this poll');
        } else if (axiosErr.response?.status === 400) {
          setError(axiosErr.response.data?.detail || 'Cannot vote');
        } else {
          setError('Failed to submit vote');
        }
        throw err;
      } finally {
        setSubmitting(false);
      }
    },
    [shortCode]
  );

  const fetchResults = useCallback(async () => {
    if (!shortCode) return;
    try {
      const res = await voteApi.getVoteResults(shortCode);
      setResult(res);
    } catch {
      // not allowed
    }
  }, [shortCode]);

  return { vote, result, loading, submitting, error, submit, fetchResults, refetch: fetchVote };
}
