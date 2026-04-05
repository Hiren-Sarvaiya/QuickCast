import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { authHeaders, endpoints, readJson } from "../utils/api";

export default function Dashboard() {
  const navigate = useNavigate();
  const [polls, setPolls] = useState([]);
  const [error, setError] = useState("");
  const [copiedPollId, setCopiedPollId] = useState("");

  const loadPolls = async () => {
    try {
      const response = await fetch(`${endpoints.API_BASE}/api/polls/my`, {
        headers: authHeaders(),
      });
      const data = await readJson(response);
      setPolls(data);
    } catch (err) {
      setError(err.message || "Failed to load polls");
      toast.error(err.message || "Failed to load polls");
    }
  };

  useEffect(() => {
    loadPolls();
  }, []);

  const reveal = async (id) => {
    try {
      const response = await fetch(
        `${endpoints.API_BASE}/api/polls/${id}/reveal`,
        { method: "PATCH", headers: authHeaders() },
      );
      await readJson(response);
      toast.success("Results revealed");
      loadPolls();
    } catch (err) {
      setError(err.message || "Reveal failed");
      toast.error(err.message || "Reveal failed");
    }
  };

  const deletePoll = async (id) => {
    try {
      const response = await fetch(`${endpoints.API_BASE}/api/polls/${id}`, {
        method: "DELETE",
        headers: authHeaders(),
      });
      await readJson(response);
      setPolls((prev) => prev.filter((poll) => poll._id !== id));
      toast.success("Poll deleted");
    } catch (err) {
      setError(err.message || "Delete failed");
      toast.error(err.message || "Delete failed");
    }
  };

  const copyCode = async (pollId, joinCode) => {
    try {
      await navigator.clipboard.writeText(joinCode);
      setCopiedPollId(pollId);
      toast.success("Join code copied");
      setTimeout(() => setCopiedPollId(""), 1200);
    } catch (err) {
      setError("Failed to copy join code");
      toast.error("Failed to copy join code");
    }
  };

  return (
    <div className='page-wrap'>
      <div className='mx-auto max-w-5xl'>
        <div className='mb-4 flex flex-wrap gap-3'>
          <button
            className='btn-primary'
            onClick={() => navigate("/poll/create")}
          >
            Create New Poll
          </button>
          <button className='btn-soft' onClick={() => navigate("/poll/join")}>
            Join a Poll
          </button>
        </div>
        {error && (
          <p className='mb-4 rounded bg-red-100 p-2 text-red-700'>{error}</p>
        )}
        <div className='space-y-3'>
          {polls.map((poll) => (
            <div className='surface-card p-4' key={poll._id}>
              <h2 className='text-lg font-bold'>{poll.question}</h2>
              <div className='mt-2 flex items-center gap-2 text-sm'>
                <span>Join code:</span>
                <span className='font-black tracking-widest'>
                  {poll.joinCode}
                </span>
                <button
                  className='rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900'
                  onClick={() => copyCode(poll._id, poll.joinCode)}
                >
                  📋 {copiedPollId === poll._id ? "Copied" : "Copy"}
                </button>
              </div>
              <p className='text-sm'>Total votes: {poll.totalVotes ?? 0}</p>
              <p className='text-sm'>
                Visibility:{" "}
                {poll.showResultsImmediately ? "Immediate" : "Manual reveal"}
              </p>
              <div className='mt-3 flex flex-wrap gap-2'>
                {!poll.resultsRevealed && (
                  <button
                    className='rounded-full bg-emerald-600 px-3 py-1 text-white disabled:opacity-60'
                    disabled={poll.resultsRevealed}
                    onClick={() => reveal(poll._id)}
                  >
                    {poll.resultsRevealed ? "Revealed" : "Reveal Results"}
                  </button>
                )}
                <button
                  className='rounded-full bg-blue-600 px-3 py-1 text-white'
                  onClick={() => navigate(`/poll/${poll._id}/results`)}
                >
                  View Results
                </button>
                <button
                  className='rounded-full bg-rose-600 px-3 py-1 text-white'
                  onClick={() => deletePoll(poll._id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
          {!polls.length && (
            <p className='text-slate-600'>No polls created yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
