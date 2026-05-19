import { Link } from 'react-router-dom';
import type { VoteListItem } from '../types';

interface Props {
  votes: VoteListItem[];
}

export default function VoteList({ votes }: Props) {
  if (votes.length === 0) {
    return (
      <div className="text-center py-12 text-gray-400">
        <p className="text-lg">No votes yet</p>
        <Link to="/create" className="text-indigo-500 hover:underline text-sm mt-2 inline-block">
          Create your first vote
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {votes.map((vote) => {
        const isExpired = vote.is_closed || (vote.deadline !== null && new Date(vote.deadline) < new Date());
        return (
          <Link
            key={vote.id}
            to={`/vote/${vote.short_code}`}
            className="block p-4 bg-white rounded-lg border border-gray-200 hover:border-indigo-300 hover:shadow-sm transition-all"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-medium text-gray-800 truncate">{vote.title}</h3>
              <span
                className={`text-xs px-2 py-0.5 rounded-full ${
                  isExpired
                    ? 'bg-red-100 text-red-600'
                    : 'bg-green-100 text-green-600'
                }`}
              >
                {isExpired ? 'Closed' : 'Active'}
              </span>
            </div>
            <div className="flex items-center gap-3 mt-1.5 text-xs text-gray-400">
              <span>{vote.total_votes} votes</span>
              {vote.deadline && <span>Deadline: {new Date(vote.deadline).toLocaleDateString()}</span>}
            </div>
          </Link>
        );
      })}
    </div>
  );
}
