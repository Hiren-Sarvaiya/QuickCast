import { useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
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
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [showOtpSection, setShowOtpSection] = useState(false);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [submittingVote, setSubmittingVote] = useState(false);
  const [doneMessage, setDoneMessage] = useState("");
  const [error, setError] = useState("");

  const requestVoteOtp = async () => {
    setError("");
    if (optionIndex < 0) {
      setError("Pick an option first");
      toast.error("Pick an option first");
      return;
    }

    setSendingOtp(true);
    try {
      const response = await fetch(
        `${endpoints.API_BASE}/api/polls/${id}/vote/request-otp`,
        {
          method: "POST",
          headers: authHeaders(),
        },
      );
      const data = await readJson(response);
      setOtpSent(true);
      setShowOtpSection(true);
      toast.success(data.message || "Vote OTP sent to your email");
    } catch (err) {
      const message = err.message || "Failed to send vote OTP";
      setError(message);
      toast.error(message);
    } finally {
      setSendingOtp(false);
    }
  };

  const submitVote = async () => {
    setError("");
    if (optionIndex < 0) return setError("Pick an option first");
    if (!/^\d{6}$/.test(otp)) {
      setError("Enter the 6-digit OTP sent to your email");
      toast.error("Enter the 6-digit OTP sent to your email");
      return;
    }

    setSubmittingVote(true);
    try {
      const response = await fetch(
        `${endpoints.API_BASE}/api/polls/${id}/vote`,
        {
          method: "POST",
          headers: authHeaders(),
          body: JSON.stringify({ optionIndex, anonymous, otp }),
        },
      );
      const data = await readJson(response);
      if (data.resultsRevealed) {
        toast.success("Vote submitted and results are available");
        navigate(`/poll/${id}/results`);
      } else {
        toast.success("Vote recorded");
        setDoneMessage(
          "Your vote has been recorded. Results will be visible when the creator reveals them.",
        );
      }
    } catch (err) {
      if (err.message === "You have already voted on this poll") {
        toast.info("You already voted on this poll");
        navigate(`/poll/${id}/results`);
        return;
      }

      setError(err.message || "Vote failed");
      toast.error(err.message || "Vote failed");
    } finally {
      setSubmittingVote(false);
    }
  };

  return (
    <div className='page-wrap page-wrap-center'>
      <div className='surface-card mx-auto w-full max-w-3xl p-6'>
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
            <p className='mb-4 text-sm text-slate-600'>
              Created by{" "}
              <span className='font-semibold text-slate-900'>
                {poll.creator || "Unknown"}
              </span>
            </p>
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
                <div className='mt-4 space-y-3'>
                  <button
                    className='btn-soft'
                    onClick={requestVoteOtp}
                    type='button'
                    disabled={sendingOtp || submittingVote}
                  >
                    {sendingOtp
                      ? "Sending OTP..."
                      : otpSent
                        ? "Resend Vote OTP"
                        : "Send Vote OTP"}
                  </button>
                  {showOtpSection && (
                    <input
                      className='field'
                      placeholder='Enter 6-digit OTP'
                      inputMode='numeric'
                      maxLength={6}
                      value={otp}
                      onChange={(e) =>
                        setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                      }
                    />
                  )}
                </div>
                {showOtpSection && (
                  <>
                    {error && <p className='mt-3 text-red-600'>{error}</p>}
                    {doneMessage && (
                      <p className='mt-3 rounded bg-emerald-100 p-2 text-emerald-700'>
                        {doneMessage}
                      </p>
                    )}
                    <button
                      className='btn-primary mt-4'
                      onClick={submitVote}
                      disabled={submittingVote || sendingOtp}
                    >
                      {submittingVote ? "Submitting..." : "Submit Vote"}
                    </button>
                  </>
                )}
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
