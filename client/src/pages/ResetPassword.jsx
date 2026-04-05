import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { toast } from "react-toastify";
import Navbar from "../components/Navbar";
import { endpoints, readJson } from "../utils/api";

export default function ResetPassword() {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState(location.state?.email || '');
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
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
    <div className='min-h-screen bg-slate-100'>
      <Navbar />
      <div className='mx-auto mt-16 w-full max-w-md rounded bg-white p-6 shadow'>
        <h1 className='mb-2 text-3xl font-bold'>Set New Password</h1>
        <p className='mb-4 text-sm text-slate-600'>Create a new password using the OTP sent to your email.</p>
        <form className='space-y-4' onSubmit={submit}>
          <input
            className='w-full rounded border p-3'
            placeholder='Email'
            type='email'
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            className='w-full rounded border p-3'
            placeholder='OTP'
            inputMode='numeric'
            maxLength={6}
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
            required
          />
          <input
            className='w-full rounded border p-3'
            placeholder='New password'
            type='password'
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <input
            className='w-full rounded border p-3'
            placeholder='Confirm new password'
            type='password'
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />
          {error && <p className='text-sm text-red-600'>{error}</p>}
          <button
            className='w-full rounded bg-slate-900 p-3 font-semibold text-white'
            disabled={loading}
          >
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
