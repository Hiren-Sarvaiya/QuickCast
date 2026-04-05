import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import Navbar from '../components/Navbar';
import { authHeaders, endpoints, readJson } from '../utils/api';

export default function JoinPoll() {
  const navigate = useNavigate();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch(`${endpoints.API_BASE}/api/polls/join/${code}`, { headers: authHeaders() });
      const poll = await readJson(response);

      if (poll.alreadyVoted) {
        toast.info('You already voted. Opening results.');
        navigate(`/poll/${poll._id}/results`);
        return;
      }

      toast.success('Poll loaded');
      navigate(`/poll/${poll._id}/vote`, { state: { poll } });
    } catch (err) {
      setError(err.message || 'Poll not found');
      toast.error(err.message || 'Poll not found');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100">
      <Navbar />
      <div className="mx-auto mt-16 w-full max-w-md rounded bg-white p-6 shadow">
        <h1 className="mb-4 text-2xl font-black">Join Poll</h1>
        <form className="space-y-4" onSubmit={submit}>
          <input className="w-full rounded border p-3 text-center text-xl tracking-[0.4em] uppercase" maxLength={6} placeholder="ABC123" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} required />
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button className="w-full rounded bg-slate-900 p-3 font-semibold text-white disabled:opacity-60" disabled={loading}>
            {loading ? 'Joining...' : 'Join Poll'}
          </button>
        </form>
      </div>
    </div>
  );
}
