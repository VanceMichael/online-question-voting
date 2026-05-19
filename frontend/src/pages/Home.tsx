import { useAuth } from "../hooks/useAuth";

export default function Home() {
  const { user } = useAuth();
  return (
    <div className="max-w-2xl mx-auto text-center py-12">
      <h1 className="text-3xl font-bold text-gray-800 mb-4">🗳️ 团队在线投票系统</h1>
      <p className="text-gray-500 mb-8">轻量、简单、支持截止时间、防止从众投票</p>
      {user ? (
        <div className="space-x-4">
          <a href="/create" className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700">发起新投票</a>
          <a href="/my" className="inline-block bg-white text-gray-700 border px-6 py-3 rounded-lg hover:bg-gray-50">管理我的投票</a>
        </div>
      ) : (
        <div className="space-x-4">
          <a href="/login" className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700">登录</a>
          <a href="/register" className="inline-block bg-white text-gray-700 border px-6 py-3 rounded-lg hover:bg-gray-50">注册</a>
        </div>
      )}
      <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-4 text-left">
        <div className="bg-white p-4 rounded-lg shadow-sm">
          <div className="font-semibold mb-1">🔒 隐私保护</div>
          <div className="text-sm text-gray-500">未投票者看不到实时结果</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm">
          <div className="font-semibold mb-1">⏰ 截止时间</div>
          <div className="text-sm text-gray-500">过期后自动关闭投票</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm">
          <div className="font-semibold mb-1">📊 结果分析</div>
          <div className="text-sm text-gray-500">柱状图 + CSV 导出</div>
        </div>
      </div>
    </div>
  );
}
