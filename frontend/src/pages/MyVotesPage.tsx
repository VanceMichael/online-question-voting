import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getMyVotes, closeVote, deleteVote, exportVoteCsv } from '../api/admin';
import type { VoteListItem } from '../types';

export default function MyVotesPage() {
  const [votes, setVotes] = useState<VoteListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const fetchVotes = async () => {
    try {
      const data = await getMyVotes();
      setVotes(data);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVotes();
  }, []);

  const handleClose = async (voteId: string) => {
    if (!confirm('Close this vote? No more votes will be accepted.')) return;
    setActionLoading(voteId);
    try {
      await closeVote(voteId);
      await fetchVotes();
    } catch {
      // ignore
    } finally {
      setActionLoading(null);
    }
  };

  const handleDelete = async (voteId: string) => {
    if (!confirm('Delete this vote permanently?')) return;
    setActionLoading(voteId);
    try {
      await deleteVote(voteId);
      await fetchVotes();
    } catch {
      // ignore
    } finally {
      setActionLoading(null);
    }
  };

  const handleExport = async (voteId: string) => {
    setActionLoading(voteId);
    try {
      await exportVoteCsv(voteId);
    } catch {
      // ignore
    } finally {
      setActionLoading(null);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-indigo-600 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">My Votes</h1>
        <Link
          to="/create"
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium transition-colors"
        >
          + New Vote
        </Link>
      </div>

      {votes.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <p className="text-lg">You haven't created any votes yet</p>
          <Link to="/create" className="text-indigo-500 hover:underline text-sm mt-2 inline-block">
            Create your first vote
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {votes.map((vote) => {
            const isExpired = vote.is_closed || (vote.deadline !== null && new Date(vote.deadline) < new Date());
            return (
              <div
                key={vote.id}
                className="p-4 bg-white rounded-lg border border-gray-200 flex items-center justify-between"
              >
                <div className="flex-1 min-w-0">
                  <Link
                    to={`/vote/${vote.short_code}`}
                    className="font-medium text-gray-800 hover:text-indigo-600 transition-colors block truncate"
                  >
                    {vote.title}
                  </Link>
                  <div className="flex items-center gap-3 mt-1 text-xs text-gray-400">
                    <span>{vote.total_votes} votes</span>
                    <span
                      className={`px-1.5 py-0.5 rounded text-xs ${
                        isExpired ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'
                      }`}
                    >
                      {isExpired ? 'Closed' : 'Active'}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2 ml-4">
                  {!isExpired && (
                    <button
                      onClick={() => handleClose(vote.id)}
                      disabled={actionLoading === vote.id}
                      className="px-3 py-1.5 text-xs bg-amber-50 text-amber-600 hover:bg-amber-100 rounded-md transition-colors disabled:opacity-50"
                    >
                      Close
                    </button>
                  )}
                  <button
                    onClick={() => handleExport(vote.id)}
                    disabled={actionLoading === vote.id}
                    className="px-3 py-1.5 text-xs bg-emerald-50 text-emerald-600 hover:bg-emerald-100 rounded-md transition-colors disabled:opacity-50"
                  >
                    CSV
                  </button>
                  <button
                    onClick={() => handleDelete(vote.id)}
                    disabled={actionLoading === vote.id}
                    className="px-3 py-1.5 text-xs bg-red-50 text-red-600 hover:bg-red-100 rounded-md transition-colors disabled:opacity-50"
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
