import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await login(email, password);
      navigate("/");
    } catch (ex: any) {
      setErr(ex.message || "登录失败");
    }
  };

  return (
    <div className="max-w-sm mx-auto mt-16 bg-white rounded-xl shadow p-6">
      <h1 className="text-xl font-semibold mb-4">登录</h1>
      <form onSubmit={onSubmit} className="space-y-3">
        <input className="w-full border rounded px-3 py-2" type="email" placeholder="邮箱" value={email} onChange={e => setEmail(e.target.value)} required />
        <input className="w-full border rounded px-3 py-2" type="password" placeholder="密码" value={password} onChange={e => setPassword(e.target.value)} required />
        {err && <div className="text-red-500 text-sm">{err}</div>}
        <button className="w-full bg-blue-600 text-white rounded py-2 hover:bg-blue-700">登录</button>
      </form>
      <div className="text-center text-sm text-gray-500 mt-3">
        还没有账号？<a href="/register" className="text-blue-600">注册</a>
      </div>
    </div>
  );
}
