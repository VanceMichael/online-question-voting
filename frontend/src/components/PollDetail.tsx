import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { getPollResults, vote } from '../api/poll';
import { useAuthContext } from '../contexts/AuthContext';
import type { Poll, PollWithResults } from '../types';

interface PollDetailProps {
  poll: Poll;
}

const PollDetail = ({ poll }: PollDetailProps) => {
  const { user } = useAuthContext();
  const navigate = useNavigate();
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [results, setResults] = useState<PollWithResults | null>(null);
  const [loadingResults, setLoadingResults] = useState(false);
  const [voting, setVoting] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const now = new Date();
  const deadline = poll.deadline ? new Date(poll.deadline) : null;
  const isExpired = deadline ? deadline < now : false;
  const isClosed = !poll.is_active || isExpired;

  const fetchResults = async () => {
    if (!user) return;
    setLoadingResults(true);
    try {
      const data = await getPollResults(poll.short_code);
      setResults(data);
    } catch (err: any) {
      if (err.response?.status !== 403) {
        console.error('Failed to fetch results:', err);
      }
    } finally {
      setLoadingResults(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchResults();
    }
  }, [user, poll.short_code]);

  const handleVote = async () => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (selectedOption === null) {
      setError('请选择一个选项');
      return;
    }
    setVoting(true);
    setError('');
    try {
      await vote(poll.short_code, selectedOption);
      await fetchResults();
    } catch (err: any) {
      if (err.response?.status === 409) {
        setError('您已经投过票了');
        fetchResults();
      } else {
        setError(err.response?.data?.detail || '投票失败');
      }
    } finally {
      setVoting(false);
    }
  };

  const copyShareLink = () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleString('zh-CN');
  };

  const chartData = results
    ? results.options.map((opt) => ({
        name: opt.text,
        votes: opt.vote_count,
        percentage: results.total_votes > 0 ? ((opt.vote_count / results.total_votes) * 100).toFixed(1) : '0',
      }))
    : [];

  const canSeeResults = user && results && (poll.creator_id === user.id || results.user_has_voted);

  return (
    <div className="max-w-2xl mx-auto mt-8">
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h1 className="text-2xl font-bold">{poll.title}</h1>
            {poll.description && <p className="text-gray-600 mt-2">{poll.description}</p>}
          </div>
          <button
            onClick={copyShareLink}
            className="px-3 py-1 text-sm bg-blue-50 text-blue-600 rounded hover:bg-blue-100"
          >
            {copied ? '已复制' : '分享链接'}
          </button>
        </div>

        <div className="text-sm text-gray-500 mb-6 pb-4 border-b">
          创建于 {formatDate(poll.created_at)}
          {deadline && <> · 截止时间: {formatDate(poll.deadline!)}</>}
          {isClosed && (
            <span className="ml-2 inline-block px-2 py-0.5 bg-gray-100 text-gray-600 rounded">
              已结束
            </span>
          )}
        </div>

        {!canSeeResults && (
          <div className="space-y-3 mb-6">
            {poll.options.map((option) => (
              <label
                key={option.id}
                className={`block p-4 border rounded-lg cursor-pointer transition ${
                  selectedOption === option.id
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                } ${isClosed ? 'opacity-60 cursor-not-allowed' : ''}`}
              >
                <input
                  type="radio"
                  name="option"
                  value={option.id}
                  checked={selectedOption === option.id}
                  onChange={() => !isClosed && setSelectedOption(option.id)}
                  disabled={isClosed}
                  className="mr-3"
                />
                {option.text}
              </label>
            ))}
          </div>
        )}

        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded">
            {error}
          </div>
        )}

        {!canSeeResults && !isClosed && (
          <button
            onClick={handleVote}
            disabled={voting || selectedOption === null}
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {voting ? '提交中...' : '提交投票'}
          </button>
        )}

        {!canSeeResults && isClosed && (
          <div className="text-center py-4 text-gray-500">
            此投票已结束
          </div>
        )}

        {!user && !canSeeResults && (
          <p className="mt-4 text-center text-gray-500">
            请先{' '}
            <a href="/login" className="text-blue-600 hover:underline">
              登录
            </a>{' '}
            后投票
          </p>
        )}

        {canSeeResults && (
          <div className="mt-6">
            <h2 className="text-xl font-bold mb-4">投票结果</h2>
            <p className="text-gray-600 mb-4">总票数: {results!.total_votes}</p>

            {results!.total_votes > 0 ? (
              <>
                <div className="h-64 mb-6">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} layout="vertical">
                      <XAxis type="number" />
                      <YAxis type="category" dataKey="name" width={100} tick={{ fontSize: 12 }} />
                      <Tooltip
                        formatter={(value: number, name: string, props: any) => [
                          `${value} 票 (${props.payload.percentage}%)`,
                          '票数',
                        ]}
                      />
                      <Bar dataKey="votes" radius={[0, 4, 4, 0]}>
                        {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill="#3B82F6" />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <div className="space-y-3">
                  {results!.options.map((option) => {
                    const percentage =
                      results!.total_votes > 0
                        ? (option.vote_count / results!.total_votes) * 100
                        : 0;
                    const isVoted = results!.user_voted_option_id === option.id;
                    return (
                      <div key={option.id} className="relative">
                        <div className="flex justify-between mb-1">
                          <span className={isVoted ? 'font-medium text-blue-600' : ''}>
                            {option.text}
                            {isVoted && ' ✓'}
                          </span>
                          <span className="text-gray-600">
                            {option.vote_count} 票 ({percentage.toFixed(1)}%)
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-blue-600 h-2 rounded-full"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            ) : (
              <p className="text-gray-500">暂无投票数据</p>
            )}
          </div>
        )}

        {user && !canSeeResults && !isClosed && (
          <p className="mt-6 text-center text-sm text-gray-500">
            投票后即可查看结果
          </p>
        )}
      </div>
    </div>
  );
};

export default PollDetail;
