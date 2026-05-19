import api from './client';
import type { Poll, PollWithResults } from '../types';

export interface CreatePollRequest {
  title: string;
  description?: string;
  options: { text: string }[];
  deadline?: string;
}

export const createPoll = async (data: CreatePollRequest): Promise<Poll> => {
  const response = await api.post<Poll>('/polls', data);
  return response.data;
};

export const getMyPolls = async (): Promise<Poll[]> => {
  const response = await api.get<Poll[]>('/polls/mine');
  return response.data;
};

export const getPoll = async (shortCode: string): Promise<Poll> => {
  const response = await api.get<Poll>(`/polls/${shortCode}`);
  return response.data;
};

export const getPollResults = async (shortCode: string): Promise<PollWithResults> => {
  const response = await api.get<PollWithResults>(`/polls/${shortCode}/results`);
  return response.data;
};

export const vote = async (shortCode: string, optionId: number): Promise<void> => {
  await api.post(`/polls/${shortCode}/vote`, { option_id: optionId });
};

export const closePoll = async (shortCode: string): Promise<Poll> => {
  const response = await api.post<Poll>(`/polls/${shortCode}/close`);
  return response.data;
};

export const deletePoll = async (shortCode: string): Promise<void> => {
  await api.delete(`/polls/${shortCode}`);
};

export const exportPollCsv = async (shortCode: string): Promise<string> => {
  const response = await api.get(`/polls/${shortCode}/export`, {
    responseType: 'text',
  });
  return response.data;
};
