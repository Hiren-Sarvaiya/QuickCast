import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { authHeaders, endpoints, readJson } from "../utils/api";

const questionRegex = /^.{10,300}$/;
const optionRegex = /^.{1,100}$/;

export default function CreatePoll() {
  const navigate = useNavigate();
  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState(["", ""]);
  const [showResultsImmediately, setShowResultsImmediately] = useState(true);
  const [createdCode, setCreatedCode] = useState("");
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const changeOption = (index, value) => {
    setOptions((prev) => prev.map((opt, i) => (i === index ? value : opt)));
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");

    const trimmed = options.map((opt) => opt.trim());
    if (!questionRegex.test(question))
      return setError("Question must be 10-300 chars");
    if (trimmed.length < 2 || trimmed.length > 6)
      return setError("Use 2-6 options");
    if (trimmed.some((opt) => !optionRegex.test(opt)))
      return setError("Each option must be 1-100 chars");
    if (
      new Set(trimmed.map((opt) => opt.toLowerCase())).size !== trimmed.length
    )
      return setError("Duplicate options are not allowed");

    setLoading(true);
    try {
      const response = await fetch(`${endpoints.API_BASE}/api/polls`, {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({
          question,
          options: trimmed,
          showResultsImmediately,
        }),
      });
      const poll = await readJson(response);
      setCreatedCode(poll.joinCode);
      toast.success(`Poll created. Join code: ${poll.joinCode}`);
      setTimeout(() => navigate("/dashboard"), 1400);
    } catch (err) {
      setError(err.message || "Failed to create poll");
      toast.error(err.message || "Failed to create poll");
    } finally {
      setLoading(false);
    }
  };

  const copyCode = async () => {
    if (!createdCode) return;
    try {
      await navigator.clipboard.writeText(createdCode);
      setCopied(true);
      toast.success("Join code copied");
      setTimeout(() => setCopied(false), 1200);
    } catch (err) {
      setError("Failed to copy join code");
      toast.error("Failed to copy join code");
    }
  };

  return (
    <div className='page-wrap page-wrap-center'>
      <div className='surface-card mx-auto w-full max-w-3xl p-6 sm:p-8'>
        <h1 className='mb-4 text-2xl font-black'>Create Poll</h1>
        <form className='space-y-3' onSubmit={submit}>
          <input
            className='field'
            placeholder='Poll question'
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            required
          />
          {options.map((opt, i) => (
            <div className='flex gap-2' key={i}>
              <input
                className='field'
                placeholder={`Option ${i + 1}`}
                value={opt}
                onChange={(e) => changeOption(i, e.target.value)}
                required
              />
              <button
                className='btn-soft'
                disabled={options.length <= 2}
                type='button'
                onClick={() =>
                  setOptions(options.filter((_, idx) => idx !== i))
                }
              >
                Remove
              </button>
            </div>
          ))}
          <button
            className='btn-soft'
            disabled={options.length >= 6}
            type='button'
            onClick={() => setOptions([...options, ""])}
          >
            Add Option
          </button>
          <label className='flex items-center gap-2 text-sm font-semibold text-slate-700'>
            <input
              checked={showResultsImmediately}
              type='checkbox'
              onChange={(e) => setShowResultsImmediately(e.target.checked)}
            />
            Show results immediately after voting
          </label>
          {error && <p className='text-sm text-red-600'>{error}</p>}
          {createdCode && (
            <div className='flex items-center gap-2 rounded-xl bg-amber-100 p-3 font-semibold'>
              <span>Your poll code is:</span>
              <span className='tracking-widest'>{createdCode}</span>
              <button
                className='rounded-full bg-amber-200 px-3 py-1 text-xs'
                type='button'
                onClick={copyCode}
              >
                📋 {copied ? "Copied" : "Copy"}
              </button>
            </div>
          )}
          <button
            className='btn-primary w-full'
            type='submit'
            disabled={loading}
          >
            {loading ? "Creating..." : "Create Poll"}
          </button>
        </form>
      </div>
    </div>
  );
}
