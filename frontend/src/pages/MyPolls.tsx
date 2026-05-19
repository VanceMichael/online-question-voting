import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import * as api from "../api/client";

interface PollListItem {
  short_id: string;
  title: string;
  description?: string;
  created_at: string;
  deadline?: string;
  is_closed: boolean;
  total_votes: number;
}

export default function MyPolls() {
  const [polls, setPolls] = useState<PollListItem[]>([]);
  const [err, setErr] = useState("");

  const load = async () => {
    try {
      setPolls(await api.myPolls());
    } catch (ex: any) {
      setErr(ex.message);
    }
  };

  useEffect(() => { load(); }, []);

  const closePoll = async (short_id: string) => {
    if (!confirm("确认提前关闭该投票？")) return;
    try {
      await api.closePoll(short_id);
      load();
    } catch (ex: any) { alert(ex.message); }
  };

  const deletePoll = async (short_id: string) => {
    if (!confirm("确认删除该投票？此操作不可撤销。")) return;
    try {
      await api.deletePoll(short_id);
      load();
    } catch (ex: any) { alert(ex.message); }
  };

  const exportCsv = async (short_id: string) => {
    try {
      const txt = await api.exportCSV(short_id);
      const blob = new Blob([txt], { type: "text/csv" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `poll_${short_id}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (ex: any) { alert(ex.message); }
  };

  const copyLink = (short_id: string) => {
    const url = `${window.location.origin}/poll/${short_id}`;
    navigator.clipboard?.writeText(url);
    alert("链接已复制：" + url);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-semibold">我的投票</h1>
        <Link to="/create" className="bg-blue-600 text-white px-4 py-2 rounded text-sm">发起新投票</Link>
      </div>
      {err && <div className="text-red-500 mb-4">{err}</div>}
      {polls.length === 0 && !err && <div className="text-gray-400 text-center py-8">还没有创建任何投票</div>}
      <div className="space-y-3">
        {polls.map(p => (
          <div key={p.short_id} className="bg-white rounded-lg shadow-sm p-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <Link to={`/poll/${p.short_id}`} className="font-semibold text-gray-800 hover:underline">{p.title}</Link>
                  {p.is_closed && <span className="text-xs bg-gray-200 text-gray-600 px-2 py-0.5 rounded">已关闭</span>}
                </div>
                {p.description && <div className="text-sm text-gray-500 mt-1 line-clamp-2">{p.description}</div>}
                <div className="text-xs text-gray-400 mt-2">
                  创建于 {new Date(p.created_at).toLocaleString()} · 总票数 {p.total_votes}
                  {p.deadline && ` · 截止 ${new Date(p.deadline).toLocaleString()}`}
                </div>
              </div>
              <div className="flex gap-2 text-sm">
                <button onClick={() => copyLink(p.short_id)} className="text-blue-600 hover:underline">复制链接</button>
                <button onClick={() => exportCsv(p.short_id)} className="text-green-600 hover:underline">导出CSV</button>
                {!p.is_closed && <button onClick={() => closePoll(p.short_id)} className="text-orange-600 hover:underline">关闭</button>}
                <button onClick={() => deletePoll(p.short_id)} className="text-red-500 hover:underline">删除</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
