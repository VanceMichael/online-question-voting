import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link to="/" className="text-xl font-bold text-indigo-600 tracking-tight">
          VoteHub
        </Link>
        <div className="flex items-center gap-4">
          {user ? (
            <>
              <Link to="/create" className="text-sm text-gray-600 hover:text-indigo-600 transition-colors">
                Create Vote
              </Link>
              <Link to="/my-votes" className="text-sm text-gray-600 hover:text-indigo-600 transition-colors">
                My Votes
              </Link>
              <span className="text-sm text-gray-400">{user.email}</span>
              <button
                onClick={handleLogout}
                className="text-sm text-red-500 hover:text-red-700 transition-colors"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm text-gray-600 hover:text-indigo-600 transition-colors">
                Login
              </Link>
              <Link to="/register" className="text-sm text-indigo-600 hover:text-indigo-800 font-medium transition-colors">
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
