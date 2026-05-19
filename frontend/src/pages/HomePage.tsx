import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export default function HomePage() {
  const { user } = useAuth();

  return (
    <div className="max-w-3xl mx-auto px-4 py-16 text-center">
      <h1 className="text-4xl font-bold text-gray-900 mb-4">
        VoteHub
      </h1>
      <p className="text-lg text-gray-500 mb-8">
        Lightweight team voting system. Create polls, share links, collect votes.
      </p>
      {user ? (
        <div className="flex items-center justify-center gap-4">
          <Link
            to="/create"
            className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors"
          >
            Create a Vote
          </Link>
          <Link
            to="/my-votes"
            className="px-6 py-3 bg-white hover:bg-gray-50 text-gray-700 border border-gray-300 rounded-lg font-medium transition-colors"
          >
            My Votes
          </Link>
        </div>
      ) : (
        <div className="flex items-center justify-center gap-4">
          <Link
            to="/register"
            className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors"
          >
            Get Started
          </Link>
          <Link
            to="/login"
            className="px-6 py-3 bg-white hover:bg-gray-50 text-gray-700 border border-gray-300 rounded-lg font-medium transition-colors"
          >
            Login
          </Link>
        </div>
      )}
    </div>
  );
}
