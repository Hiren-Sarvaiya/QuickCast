import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { getUser, removeToken } from '../utils/auth';

export default function Navbar() {
  const user = getUser();
  const navigate = useNavigate();

  const logout = () => {
    removeToken();
    localStorage.removeItem('user');
    toast.info('Logged out');
    navigate('/login');
  };

  return (
    <nav className="flex items-center justify-between bg-slate-900 px-4 py-3 text-white">
      <Link className="text-xl font-black tracking-wide" to="/dashboard">
        QuickCast Polls
      </Link>
      {user ? (
        <>
          <div className="flex items-center gap-4">
            <Link className="hover:text-amber-300" to="/dashboard">
              Dashboard
            </Link>
            <Link className="hover:text-amber-300" to="/poll/join">
              Join Poll
            </Link>
          </div>
          <div className="flex items-center gap-3">
            <span className="rounded-full bg-slate-700 px-3 py-1 text-sm">{user.username}</span>
            <button className="rounded bg-amber-400 px-3 py-1 font-semibold text-slate-900" onClick={logout}>
              Logout
            </button>
          </div>
        </>
      ) : (
        <div className="flex items-center gap-4">
          <Link className="hover:text-amber-300" to="/login">
            Login
          </Link>
          <Link className="hover:text-amber-300" to="/register">
            Register
          </Link>
        </div>
      )}
    </nav>
  );
}
