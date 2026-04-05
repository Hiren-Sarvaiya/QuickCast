import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { endpoints, readJson } from "../utils/api";

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch(
        `${endpoints.API_BASE}/api/auth/forgot-password`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        },
      );
      const data = await readJson(response);
      toast.success(data.message || "Password reset OTP sent to your email.");
      navigate("/reset-password", { state: { email: data.email || email } });
    } catch (err) {
      setError(err.message || "Failed to generate reset OTP");
      toast.error(err.message || "Failed to generate reset OTP");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='page-wrap page-wrap-center'>
      <div className='form-shell surface-card'>
        <h1 className='mb-2 text-3xl font-bold'>Reset Password</h1>
        <p className='mb-4 text-sm text-slate-600'>
          Enter your email and we will generate a reset OTP.
        </p>
        <form className='space-y-4' onSubmit={submit}>
          <input
            className='field'
            placeholder='Email'
            type='email'
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          {error && <p className='text-sm text-red-600'>{error}</p>}
          <button className='btn-primary w-full' disabled={loading}>
            {loading ? "Generating..." : "Send reset OTP"}
          </button>
        </form>

        <p className='mt-4 text-sm'>
          <Link className='font-semibold text-blue-700' to='/login'>
            Back to login
          </Link>
        </p>
      </div>
    </div>
  );
}
