import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { endpoints, readJson } from "../utils/api";
import { saveToken, saveUser } from "../utils/auth";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const message = location.state?.message;
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (message) {
      toast.success(message);
    }
  }, [message]);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch(`${endpoints.API_BASE}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await readJson(response);
      saveToken(data.token);
      saveUser(data.user);
      toast.success("Signed in successfully");
      navigate("/dashboard");
    } catch (err) {
      const message = err.message || "Login failed";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='page-wrap page-wrap-center'>
      <div className='form-shell surface-card'>
        <h1 className='mb-1 text-3xl font-bold'>Welcome Back</h1>
        <p className='mb-5 text-sm text-slate-600'>
          Sign in to manage polls and vote securely.
        </p>
        {location.state?.message && (
          <p className='mb-3 rounded-xl bg-emerald-100 p-2 text-sm text-emerald-700'>
            {location.state.message}
          </p>
        )}
        <form className='space-y-4' onSubmit={submit}>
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
            {loading ? "Signing in..." : "Login"}
          </button>
        </form>
        <p className='mt-4 text-sm'>
          No account?{" "}
          <Link className='font-semibold text-blue-700' to='/register'>
            Register
          </Link>
        </p>
        <p className='mt-2 text-sm'>
          <Link className='font-semibold text-amber-700' to='/forgot-password'>
            Forgot password?
          </Link>
        </p>
      </div>
    </div>
  );
}
