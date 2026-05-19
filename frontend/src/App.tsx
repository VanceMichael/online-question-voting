import { Routes, Route, Navigate, Link, useNavigate } from "react-router-dom";
import { useAuth } from "./hooks/useAuth";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Home from "./pages/Home";
import CreatePoll from "./pages/CreatePoll";
import PollDetail from "./pages/PollDetail";
import MyPolls from "./pages/MyPolls";

function NavBar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  return (
    <nav className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link to="/" className="text-lg font-semibold text-gray-800">🗳️ 团队投票</Link>
        <div className="flex items-center gap-4 text-sm">
          {user ? (
            <>
              <Link to="/" className="text-gray-600 hover:text-gray-900">首页</Link>
              <Link to="/my" className="text-gray-600 hover:text-gray-900">我的投票</Link>
              <Link to="/create" className="text-blue-600 hover:text-blue-800 font-medium">发起投票</Link>
              <span className="text-gray-500">{user.email}</span>
              <button onClick={() => { logout(); navigate("/login"); }} className="text-red-500 hover:text-red-700">退出</button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-gray-600 hover:text-gray-900">登录</Link>
              <Link to="/register" className="text-blue-600 hover:text-blue-800 font-medium">注册</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}

function RequireAuth({ children }: { children: JSX.Element }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="p-8 text-center">加载中...</div>;
  if (!user) return <Navigate to="/login" />;
  return children;
}

export default function App() {
  return (
    <div className="min-h-full flex flex-col">
      <NavBar />
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/create" element={<RequireAuth><CreatePoll /></RequireAuth>} />
          <Route path="/my" element={<RequireAuth><MyPolls /></RequireAuth>} />
          <Route path="/poll/:shortId" element={<PollDetail />} />
        </Routes>
      </main>
      <footer className="py-6 text-center text-xs text-gray-400">
        团队内部投票系统 · 隐私：未投票者看不到结果
      </footer>
    </div>
  );
}
