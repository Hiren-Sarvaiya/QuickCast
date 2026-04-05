import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { endpoints, readJson } from "../utils/api";

export default function ResetPassword() {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState(location.state?.email || "");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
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

    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      toast.error("Password must be at least 6 characters");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      toast.error("Passwords do not match");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(
        `${endpoints.API_BASE}/api/auth/reset-password`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, otp, password }),
        },
      );
      await readJson(response);
      toast.success("Password updated successfully");
      navigate("/login");
    } catch (err) {
      setError(err.message || "Failed to reset password");
      toast.error(err.message || "Failed to reset password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='page-wrap page-wrap-center'>
      <div className='form-shell surface-card'>
        <h1 className='mb-2 text-3xl font-bold'>Set New Password</h1>
        <p className='mb-4 text-sm text-slate-600'>
          Create a new password using the OTP sent to your email.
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
          <input
            className='field'
            placeholder='New password'
            type='password'
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <input
            className='field'
            placeholder='Confirm new password'
            type='password'
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />
          {error && <p className='text-sm text-red-600'>{error}</p>}
          <button className='btn-primary w-full' disabled={loading}>
            {loading ? "Updating..." : "Update Password"}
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
