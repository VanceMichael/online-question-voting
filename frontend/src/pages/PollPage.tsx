import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getPoll } from '../api/poll';
import PollDetail from '../components/PollDetail';
import type { Poll } from '../types';

const PollPage = () => {
  const { shortCode } = useParams<{ shortCode: string }>();
  const [poll, setPoll] = useState<Poll | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchPoll = async () => {
      if (!shortCode) return;
      try {
        const data = await getPoll(shortCode);
        setPoll(data);
      } catch (err: any) {
        setError(err.response?.data?.detail || '加载失败');
      } finally {
        setLoading(false);
      }
    };
    fetchPoll();
  }, [shortCode]);

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto mt-12 text-center">
        <p>加载中...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-2xl mx-auto mt-12 text-center">
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
          {error}
        </div>
      </div>
    );
  }

  if (!poll) {
    return null;
  }

  return <PollDetail poll={poll} />;
};

export default PollPage;
