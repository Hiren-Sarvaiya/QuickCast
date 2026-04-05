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
    <div className='mx-auto mt-16 w-full max-w-md rounded bg-white p-6 shadow'>
      <h1 className='mb-4 text-3xl font-bold'>Register</h1>
      <form className='space-y-4' onSubmit={submit}>
        <input
          className='w-full rounded border p-3'
          placeholder='Username'
          value={form.username}
          onChange={(e) => setForm({ ...form, username: e.target.value })}
          required
        />
        <input
          className='w-full rounded border p-3'
          placeholder='Email'
          type='email'
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          required
        />
        <input
          className='w-full rounded border p-3'
          placeholder='Password'
          type='password'
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          required
        />
        {error && <p className='text-sm text-red-600'>{error}</p>}
        <button
          className='w-full rounded bg-slate-900 p-3 font-semibold text-white'
          disabled={loading}
        >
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
  );
}
