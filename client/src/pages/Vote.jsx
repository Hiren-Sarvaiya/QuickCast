import { useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import { authHeaders, endpoints, readJson } from "../utils/api";

export default function Vote() {
  const navigate = useNavigate();
  const location = useLocation();
  const { id } = useParams();
  const poll = location.state?.poll;
  const alreadyVoted = Boolean(
    location.state?.alreadyVoted || poll?.alreadyVoted,
  );
  const [optionIndex, setOptionIndex] = useState(-1);
  const [anonymous, setAnonymous] = useState(false);
  const [doneMessage, setDoneMessage] = useState("");
  const [error, setError] = useState("");

  const submitVote = async () => {
    setError("");
    if (optionIndex < 0) return setError("Pick an option first");

    try {
      const response = await fetch(
        `${endpoints.API_BASE}/api/polls/${id}/vote`,
        {
          method: "POST",
          headers: authHeaders(),
          body: JSON.stringify({ optionIndex, anonymous }),
        },
      );
      const data = await readJson(response);
      if (data.resultsRevealed) {
        navigate(`/poll/${id}/results`);
      } else {
        setDoneMessage(
          "Your vote has been recorded. Results will be visible when the creator reveals them.",
        );
      }
    } catch (err) {
      if (err.message === "You have already voted on this poll") {
        navigate(`/poll/${id}/results`);
        return;
      }

      setError(err.message || "Vote failed");
    }
  };

  return (
    <div className='min-h-screen bg-slate-100'>
      <Navbar />
      <div className='mx-auto mt-8 w-full max-w-2xl rounded bg-white p-6 shadow'>
        {!poll && (
          <p>
            Poll context missing. Please{" "}
            <Link className='font-semibold text-blue-700' to='/poll/join'>
              join with code
            </Link>{" "}
            again.
          </p>
        )}
        {poll && (
          <>
            <h1 className='mb-4 text-2xl font-black'>{poll.question}</h1>
            {alreadyVoted ? (
              <div className='rounded bg-amber-100 p-3 text-amber-900'>
                <p className='font-semibold'>You have voted already.</p>
                {poll.resultsVisible ? (
                  <button
                    className='mt-3 rounded bg-slate-900 px-4 py-2 font-semibold text-white'
                    onClick={() => navigate(`/poll/${id}/results`)}
                  >
                    View Results
                  </button>
                ) : (
                  <p className='mt-2 text-sm'>
                    Results are not revealed yet by the creator.
                  </p>
                )}
              </div>
            ) : (
              <>
                <div className='space-y-2'>
                  {poll.options.map((opt, i) => (
                    <label
                      className='flex items-center gap-2 rounded border p-3'
                      key={i}
                    >
                      <input
                        checked={optionIndex === i}
                        name='choice'
                        type='radio'
                        onChange={() => setOptionIndex(i)}
                      />
                      <span>{opt.text}</span>
                    </label>
                  ))}
                </div>
                <label className='mt-4 flex items-center gap-2'>
                  <input
                    checked={anonymous}
                    type='checkbox'
                    onChange={(e) => setAnonymous(e.target.checked)}
                  />
                  Vote anonymously
                </label>
                {error && <p className='mt-3 text-red-600'>{error}</p>}
                {doneMessage && (
                  <p className='mt-3 rounded bg-emerald-100 p-2 text-emerald-700'>
                    {doneMessage}
                  </p>
                )}
                <button
                  className='mt-4 rounded bg-slate-900 px-4 py-2 font-semibold text-white'
                  onClick={submitVote}
                >
                  Submit Vote
                </button>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
