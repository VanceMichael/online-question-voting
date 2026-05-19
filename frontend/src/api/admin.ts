import api from './client';
import type { VoteListItem } from '../types';

export async function getMyVotes(): Promise<VoteListItem[]> {
  const { data } = await api.get<VoteListItem[]>('/admin/votes');
  return data;
}

export async function closeVote(voteId: string): Promise<void> {
  await api.post(`/admin/votes/${voteId}/close`);
}

export async function deleteVote(voteId: string): Promise<void> {
  await api.delete(`/admin/votes/${voteId}`);
}

export async function exportVoteCsv(voteId: string): Promise<void> {
  const { data } = await api.get(`/admin/votes/${voteId}/export`, { responseType: 'blob' });
  const url = window.URL.createObjectURL(new Blob([data]));
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `vote_${voteId}.csv`);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}
