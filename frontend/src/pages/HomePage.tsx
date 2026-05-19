import { Link } from 'react-router-dom';
import { useAuthContext } from '../contexts/AuthContext';

const HomePage = () => {
  const { user, loading } = useAuthContext();

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto mt-12 text-center">
        <p>加载中...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto mt-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">在线投票系统</h1>
        <p className="text-xl text-gray-600 mb-8">
          简单、快速地创建和分享投票，收集团队意见
        </p>
        {user ? (
          <Link
            to="/polls/new"
            className="inline-block bg-blue-600 text-white px-8 py-3 rounded-lg text-lg font-medium hover:bg-blue-700"
          >
            创建新投票
          </Link>
        ) : (
          <Link
            to="/register"
            className="inline-block bg-blue-600 text-white px-8 py-3 rounded-lg text-lg font-medium hover:bg-blue-700"
          >
            立即注册
          </Link>
        )}
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="text-3xl mb-3">📊</div>
          <h3 className="text-lg font-semibold mb-2">实时结果</h3>
          <p className="text-gray-600">投票结果实时更新，柱状图直观展示</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="text-3xl mb-3">🔒</div>
          <h3 className="text-lg font-semibold mb-2">防重复投票</h3>
          <p className="text-gray-600">同一用户只能投一次，确保结果真实</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="text-3xl mb-3">⏰</div>
          <h3 className="text-lg font-semibold mb-2">截止时间</h3>
          <p className="text-gray-600">可设置投票截止时间，过期自动关闭</p>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
