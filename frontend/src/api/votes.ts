import api from './client';
import type { Vote, VoteDetail, VoteResult } from '../types';

export interface CreateVotePayload {
  title: string;
  description: string;
  options: { content: string }[];
  deadline: string | null;
}

export async function createVote(payload: CreateVotePayload): Promise<Vote> {
  const { data } = await api.post<Vote>('/votes/', payload);
  return data;
}

export async function getVote(shortCode: string): Promise<VoteDetail> {
  const { data } = await api.get<VoteDetail>(`/votes/${shortCode}`);
  return data;
}

export async function submitVote(shortCode: string, optionId: string): Promise<void> {
  await api.post(`/votes/${shortCode}/vote`, { option_id: optionId });
}

export async function getVoteResults(shortCode: string): Promise<VoteResult> {
  const { data } = await api.get<VoteResult>(`/votes/${shortCode}/results`);
  return data;
}
