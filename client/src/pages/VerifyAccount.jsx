import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { endpoints, readJson } from "../utils/api";
import { saveToken, saveUser } from "../utils/auth";

export default function VerifyAccount() {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState(location.state?.email || "");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (location.state?.email) {
      setEmail(location.state.email);
    }
  }, [location.state?.email]);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch(
        `${endpoints.API_BASE}/api/auth/verify-registration-otp`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, otp }),
        },
      );
      const data = await readJson(response);
      saveToken(data.token);
      saveUser(data.user);
      toast.success("Account verified successfully");
      navigate("/dashboard");
    } catch (err) {
      const message = err.message || "Verification failed";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='page-wrap page-wrap-center'>
      <div className='form-shell surface-card'>
        <h1 className='mb-2 text-3xl font-bold'>Verify Account</h1>
        <p className='mb-4 text-sm text-slate-600'>
          Enter your email and OTP to activate your account.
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
          <input
            className='field'
            placeholder='OTP'
            inputMode='numeric'
            maxLength={6}
            value={otp}
            onChange={(e) =>
              setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
            }
            required
          />
          {error && <p className='text-sm text-red-600'>{error}</p>}
          <button className='btn-primary w-full' disabled={loading}>
            {loading ? "Verifying..." : "Verify Account"}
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
