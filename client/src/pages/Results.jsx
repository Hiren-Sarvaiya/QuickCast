import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { authHeaders, endpoints, readJson } from "../utils/api";

export default function Results() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  const loadResults = async () => {
    try {
      const response = await fetch(
        `${endpoints.API_BASE}/api/polls/${id}/results`,
        { headers: authHeaders() },
      );
      const resultData = await readJson(response);
      setData(resultData);
    } catch (err) {
      setError(err.message || "Failed to load results");
      toast.error(err.message || "Failed to load results");
    }
  };

  useEffect(() => {
    loadResults();
    const timer = setInterval(loadResults, 10000);
    return () => clearInterval(timer);
  }, [id]);

  const reveal = async () => {
    try {
      const response = await fetch(
        `${endpoints.API_BASE}/api/polls/${id}/reveal`,
        { method: "PATCH", headers: authHeaders() },
      );
      await readJson(response);
      toast.success("Results revealed");
      loadResults();
    } catch (err) {
      setError(err.message || "Reveal failed");
      toast.error(err.message || "Reveal failed");
    }
  };

  return (
    <div className='page-wrap page-wrap-center'>
      <div className='surface-card mx-auto w-full max-w-4xl p-6'>
        {error && <p className='mb-3 text-red-600'>{error}</p>}
        {data && data.visible === false && (
          <div className='rounded bg-amber-100 p-3'>
            <p>Results not revealed yet by the creator.</p>
            <p className='mt-1 text-sm text-amber-900'>
              Created by{" "}
              <span className='font-semibold'>{data.creator || "Unknown"}</span>
            </p>
          </div>
        )}
        {data && data.visible && (
          <>
            <h1 className='mb-4 text-2xl font-black'>{data.question}</h1>
            <p className='mb-4 text-sm text-slate-600'>
              Created by{" "}
              <span className='font-semibold text-slate-900'>
                {data.creator || "Unknown"}
              </span>
            </p>
            <div className='space-y-3'>
              {data.options.map((opt, i) => {
                const pct = data.totalVotes
                  ? Math.round((opt.totalVotes / data.totalVotes) * 100)
                  : 0;
                return (
                  <div
                    className='rounded-xl border border-slate-200 bg-white/80 p-3'
                    key={i}
                  >
                    <p className='font-semibold'>{opt.text}</p>
                    <p className='text-sm'>
                      {opt.totalVotes} votes ({pct}%)
                    </p>
                    <div className='mt-2 h-3 rounded bg-slate-200'>
                      <div
                        className='h-3 rounded bg-emerald-500'
                        style={{ width: `${pct}%` }}
                      ></div>
                    </div>
                    <ul className='mt-2 text-sm text-slate-700'>
                      {opt.namedVoters.map((voter, idx) => (
                        <li key={idx}>
                          {voter.username} -{" "}
                          {new Date(voter.votedAt).toLocaleString()}
                        </li>
                      ))}
                    </ul>
                    <p className='mt-1 text-sm text-slate-600'>
                      + {opt.anonymousCount} anonymous votes
                    </p>
                  </div>
                );
              })}
            </div>
            <p className='mt-4 text-sm font-semibold'>
              Total votes: {data.totalVotes}
            </p>
            {data.isCreator && !data.resultsRevealed && (
              <button className='btn-primary mt-4' onClick={reveal}>
                Reveal Results
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
