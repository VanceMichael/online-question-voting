import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getMyPolls, deletePoll, closePoll, exportPollCsv } from '../api/poll';
import type { Poll } from '../types';

const MyPollsPage = () => {
  const [polls, setPolls] = useState<Poll[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchPolls = async () => {
    try {
      const data = await getMyPolls();
      setPolls(data);
    } catch (err) {
      console.error('Failed to fetch polls:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPolls();
  }, []);

  const handleDelete = async (shortCode: string) => {
    if (!confirm('确定要删除这个投票吗？此操作不可恢复。')) {
      return;
    }
    try {
      await deletePoll(shortCode);
      setPolls(polls.filter((p) => p.short_code !== shortCode));
    } catch (err) {
      console.error('Failed to delete poll:', err);
    }
  };

  const handleClose = async (shortCode: string) => {
    if (!confirm('确定要提前关闭这个投票吗？')) {
      return;
    }
    try {
      await closePoll(shortCode);
      fetchPolls();
    } catch (err) {
      console.error('Failed to close poll:', err);
    }
  };

  const handleExport = async (shortCode: string) => {
    try {
      const csv = await exportPollCsv(shortCode);
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `poll_${shortCode}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Failed to export poll:', err);
    }
  };

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return '无';
    return new Date(dateStr).toLocaleString('zh-CN');
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto mt-12 text-center">
        <p>加载中...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto mt-8">
      <h1 className="text-2xl font-bold mb-6">我的投票</h1>
      {polls.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg shadow">
          <p className="text-gray-500 mb-4">暂无投票</p>
          <Link
            to="/polls/new"
            className="text-blue-600 hover:text-blue-700 font-medium"
          >
            创建第一个投票 →
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {polls.map((poll) => (
            <div
              key={poll.id}
              className="bg-white p-4 rounded-lg shadow flex justify-between items-center"
            >
              <div className="flex-1">
                <Link
                  to={`/polls/${poll.short_code}`}
                  className="text-lg font-medium text-blue-600 hover:underline"
                >
                  {poll.title}
                </Link>
                <div className="text-sm text-gray-500 mt-1">
                  截止时间: {formatDate(poll.deadline)} · {poll.options.length} 个选项
                </div>
                <div className="text-sm mt-1">
                  {poll.is_active ? (
                    <span className="text-green-600">进行中</span>
                  ) : (
                    <span className="text-gray-500">已结束</span>
                  )}
                </div>
              </div>
              <div className="flex gap-2 ml-4">
                <button
                  onClick={() => handleExport(poll.short_code)}
                  className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200"
                >
                  导出
                </button>
                {poll.is_active && (
                  <button
                    onClick={() => handleClose(poll.short_code)}
                    className="px-3 py-1 text-sm bg-yellow-100 text-yellow-700 rounded hover:bg-yellow-200"
                  >
                    关闭
                  </button>
                )}
                <button
                  onClick={() => handleDelete(poll.short_code)}
                  className="px-3 py-1 text-sm bg-red-100 text-red-700 rounded hover:bg-red-200"
                >
                  删除
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyPollsPage;
