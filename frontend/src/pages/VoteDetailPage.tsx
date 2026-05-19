import { useParams } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useVote } from '../hooks/useVote';
import VoteOptions from '../components/VoteOptions';
import ResultChart from '../components/ResultChart';

export default function VoteDetailPage() {
  const { shortCode } = useParams<{ shortCode: string }>();
  const { user } = useAuth();
  const { vote, result, loading, submitting, error, submit, fetchResults } = useVote(shortCode);

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-indigo-600 border-t-transparent" />
      </div>
    );
  }

  if (!vote) {
    return (
      <div className="text-center py-20 text-gray-500">
        <p className="text-lg">Vote not found</p>
      </div>
    );
  }

  const isExpired = vote.is_closed || (vote.deadline !== null && new Date(vote.deadline) < new Date());
  const isCreator = user?.id === vote.creator_id;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-2">
            <h1 className="text-2xl font-bold text-gray-900">{vote.title}</h1>
            {isExpired && (
              <span className="text-xs px-2 py-0.5 bg-red-100 text-red-600 rounded-full font-medium">
                Closed
              </span>
            )}
          </div>
          {vote.description && (
            <p className="text-gray-600 mb-2">{vote.description}</p>
          )}
          <div className="flex items-center gap-3 text-xs text-gray-400">
            <span>Share link: <code className="bg-gray-100 px-1.5 py-0.5 rounded">{window.location.origin}/vote/{vote.short_code}</code></span>
          </div>
          {vote.deadline && (
            <p className="text-xs text-gray-400 mt-1">
              Deadline: {new Date(vote.deadline).toLocaleString()}
            </p>
          )}
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
            {error}
          </div>
        )}

        {vote.has_voted || isCreator ? (
          <div>
            {result ? (
              <ResultChart result={result} />
            ) : (
              <div className="space-y-2">
                <button
                  onClick={fetchResults}
                  className="text-indigo-600 hover:text-indigo-800 text-sm font-medium transition-colors"
                >
                  View Results
                </button>
              </div>
            )}
            {!vote.has_voted && !isExpired && isCreator && (
              <div className="mt-4 pt-4 border-t border-gray-100">
                <p className="text-xs text-gray-400 mb-2">You are the creator — you can also vote:</p>
                <VoteOptions
                  options={vote.options}
                  disabled={false}
                  onSubmit={submit}
                  submitting={submitting}
                />
              </div>
            )}
          </div>
        ) : (
          <div>
            {isExpired ? (
              <div className="text-center py-6 text-gray-400">
                <p className="text-lg">This vote has ended</p>
              </div>
            ) : (
              <VoteOptions
                options={vote.options}
                disabled={isExpired}
                onSubmit={submit}
                submitting={submitting}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
