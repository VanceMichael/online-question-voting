import type { VoteResult } from '../types';

interface Props {
  result: VoteResult;
}

const COLORS = [
  'bg-indigo-500',
  'bg-emerald-500',
  'bg-amber-500',
  'bg-rose-500',
  'bg-cyan-500',
  'bg-violet-500',
  'bg-lime-500',
  'bg-pink-500',
  'bg-teal-500',
  'bg-orange-500',
];

export default function ResultChart({ result }: Props) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-lg font-semibold text-gray-800">Results</h3>
        <span className="text-sm text-gray-500">Total: {result.total_votes} votes</span>
      </div>
      {result.options
        .sort((a, b) => a.sort_order - b.sort_order)
        .map((opt, idx) => (
          <div key={opt.id} className="space-y-1">
            <div className="flex justify-between text-sm">
              <span className="font-medium text-gray-700">{opt.content}</span>
              <span className="text-gray-500">
                {opt.vote_count} vote{opt.vote_count !== 1 ? 's' : ''} ({opt.percentage}%)
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${COLORS[idx % COLORS.length]}`}
                style={{ width: `${opt.percentage}%` }}
              />
            </div>
          </div>
        ))}
    </div>
  );
}
