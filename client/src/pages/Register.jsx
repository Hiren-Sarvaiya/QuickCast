import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { endpoints, readJson } from "../utils/api";

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const usernameRegex = /^[a-zA-Z0-9_]{3,20}$/;
const passwordRegex = /^.{6,}$/;

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");

    if (!usernameRegex.test(form.username)) return setError("Invalid username");
    if (!emailRegex.test(form.email)) return setError("Invalid email");
    if (!passwordRegex.test(form.password))
      return setError("Password must be at least 6 characters");

    setLoading(true);
    try {
      const response = await fetch(`${endpoints.API_BASE}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await readJson(response);
      toast.success(
        data.message || "Registration created. OTP sent to your email.",
      );
      navigate("/verify-account", {
        state: { email: data.email || form.email },
      });
    } catch (err) {
      setError(err.message || "Registration failed");
      toast.error(err.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='page-wrap page-wrap-center'>
      <div className='form-shell surface-card'>
        <h1 className='mb-1 text-3xl font-bold'>Create Account</h1>
        <p className='mb-5 text-sm text-slate-600'>
          Set up your account and verify using OTP.
        </p>
        <form className='space-y-4' onSubmit={submit}>
          <input
            className='field'
            placeholder='Username'
            value={form.username}
            onChange={(e) => setForm({ ...form, username: e.target.value })}
            required
          />
          <input
            className='field'
            placeholder='Email'
            type='email'
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />
          <input
            className='field'
            placeholder='Password'
            type='password'
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required
          />
          {error && <p className='text-sm text-red-600'>{error}</p>}
          <button className='btn-primary w-full' disabled={loading}>
            {loading ? "Creating account..." : "Register"}
          </button>
        </form>
        <p className='mt-4 text-sm'>
          Already have an account?{" "}
          <Link className='font-semibold text-blue-700' to='/login'>
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}
