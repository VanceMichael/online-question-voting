import { Link, useNavigate } from 'react-router-dom';
import { useAuthContext } from '../contexts/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuthContext();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-white shadow-sm border-b">
      <div className="max-w-4xl mx-auto px-4 py-4 flex justify-between items-center">
        <Link to="/" className="text-xl font-bold text-blue-600">
          在线投票
        </Link>
        <div className="flex items-center gap-4">
          {user ? (
            <>
              <Link to="/polls/new" className="text-gray-600 hover:text-blue-600">
                创建投票
              </Link>
              <Link to="/polls/mine" className="text-gray-600 hover:text-blue-600">
                我的投票
              </Link>
              <span className="text-gray-500 text-sm">{user.email}</span>
              <button
                onClick={handleLogout}
                className="text-gray-600 hover:text-red-600 text-sm"
              >
                退出
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-gray-600 hover:text-blue-600">
                登录
              </Link>
              <Link
                to="/register"
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
              >
                注册
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
