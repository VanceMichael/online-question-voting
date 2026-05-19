import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import * as api from "../api/client";
import { useAuth } from "../hooks/useAuth";

interface OptionResult {
  id: number;
  text: string;
  count: number;
  percentage: number;
}

interface Poll {
  short_id: string;
  title: string;
  description?: string;
  deadline?: string;
  is_closed: boolean;
  is_expired: boolean;
  options: { id: number; text: string }[];
}

export default function PollDetail() {
  const { shortId } = useParams();
  const { user } = useAuth();
  const [poll, setPoll] = useState<Poll | null>(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [selected, setSelected] = useState<number | null>(null);
  const [voteErr, setVoteErr] = useState("");
  const [voted, setVoted] = useState(false);
  const [results, setResults] = useState<{ total_votes: number; options: OptionResult[] } | null>(null);
  const [showResults, setShowResults] = useState(false);

  const load = async () => {
    if (!shortId) return;
    try {
      const data: any = await api.publicPoll(shortId);
      setPoll(data);
      if (user) {
        const s = await api.myVoteStatus(shortId);
        setVoted(s.has_voted);
      }
    } catch (ex: any) {
      setErr(ex.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [shortId]);

  const doVote = async () => {
    if (!shortId || selected == null) return;
    try {
      await api.castVote(shortId, selected);
      setVoted(true);
      setVoteErr("");
    } catch (ex: any) {
      if (ex.status === 409) setVoteErr("你已经投过票了，每人只能投一次");
      else setVoteErr(ex.message);
    }
  };

  const loadResults = async () => {
    if (!shortId) return;
    try {
      const res = await api.getResults(shortId);
      setResults(res);
      setShowResults(true);
    } catch (ex: any) {
      alert(ex.message);
    }
  };

  const isOver = poll && (poll.is_closed || poll.is_expired);

  if (loading) return <div className="p-8 text-center">加载中...</div>;
  if (err) return <div className="p-8 text-center text-red-500">{err}</div>;
  if (!poll) return null;

  return (
    <div className="max-w-xl mx-auto">
      <div className="bg-white rounded-xl shadow p-6 mb-4">
        <div className="flex items-center gap-2 mb-2">
          <h1 className="text-xl font-semibold">{poll.title}</h1>
          {poll.is_closed && <span className="text-xs bg-gray-200 text-gray-600 px-2 py-0.5 rounded">已关闭</span>}
          {poll.is_expired && !poll.is_closed && <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded">已过期</span>}
        </div>
        {poll.description && <p className="text-gray-600 text-sm mb-3">{poll.description}</p>}
        {poll.deadline && (
          <div className="text-xs text-gray-400 mb-3">截止：{new Date(poll.deadline).toLocaleString()}</div>
        )}

        <div className="space-y-2">
          {poll.options.map(o => (
            <label key={o.id} className={`block border rounded-lg p-3 cursor-pointer transition ${selected === o.id ? "border-blue-500 bg-blue-50" : "border-gray-200 hover:border-gray-300"} ${isOver ? "opacity-60" : ""}`}>
              <div className="flex items-center gap-2">
                <input type="radio" name="vote" disabled={!!isOver || voted} checked={selected === o.id} onChange={() => setSelected(o.id)} />
                <span className="text-gray-800">{o.text}</span>
              </div>
            </label>
          ))}
        </div>

        <div className="mt-4 flex items-center gap-3">
          {!user && <div className="text-sm text-gray-500">登录后才能投票</div>}
          {user && !isOver && !voted && (
            <button onClick={doVote} disabled={selected == null} className="bg-blue-600 text-white px-5 py-2 rounded disabled:opacity-50">提交投票</button>
          )}
          {user && voted && <div className="text-sm text-green-600">✓ 已投票</div>}
          {isOver && <div className="text-sm text-gray-500">投票已结束</div>}
          {voteErr && <div className="text-sm text-red-500">{voteErr}</div>}
        </div>

        {(voted || user) && (
          <button onClick={loadResults} className="mt-4 text-sm text-blue-600 hover:underline">
            {showResults ? "刷新结果" : "查看结果"}
          </button>
        )}
      </div>

      {showResults && results && (
        <div className="bg-white rounded-xl shadow p-6">
          <div className="text-sm text-gray-500 mb-3">总票数：{results.total_votes}</div>
          <div className="space-y-3">
            {results.options.map(o => (
              <div key={o.id}>
                <div className="flex justify-between text-sm mb-1">
                  <span>{o.text}</span>
                  <span className="text-gray-500">{o.count} 票 · {o.percentage}%</span>
                </div>
                <div className="h-2 bg-gray-100 rounded overflow-hidden">
                  <div className="h-full bg-blue-500" style={{ width: `${o.percentage}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
