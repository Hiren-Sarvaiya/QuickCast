import { NavLink, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { getUser, isLoggedIn, removeToken } from "../utils/auth";

function navClass({ isActive }) {
  return isActive
    ? "rounded-full bg-white/20 px-3 py-1.5 text-sm font-semibold text-white"
    : "rounded-full px-3 py-1.5 text-sm font-semibold text-slate-100 transition hover:bg-white/10";
}

export default function SiteHeader() {
  const navigate = useNavigate();
  const loggedIn = isLoggedIn();
  const user = getUser();

  const logout = () => {
    removeToken();
    localStorage.removeItem("user");
    toast.info("Logged out");
    navigate("/login");
  };

  return (
    <header className='sticky top-0 z-50 border-b border-white/30 bg-slate-900/85 backdrop-blur'>
      <div className='mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-3'>
        <NavLink className='text-xl font-black tracking-wide text-white' to='/'>
          QuickCast
        </NavLink>

        <div className='flex items-center gap-2'>
          {loggedIn ? (
            <>
              <span className='hidden rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white sm:inline-block'>
                @{user?.username || "user"}
              </span>
              <NavLink className={navClass} to='/dashboard'>
                Dashboard
              </NavLink>
              <button
                className='rounded-full bg-amber-400 px-3 py-1.5 text-sm font-bold text-slate-900 transition hover:bg-amber-300'
                onClick={logout}
                type='button'
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink className={navClass} to='/login'>
                Login
              </NavLink>
              <NavLink className={navClass} to='/register'>
                Register
              </NavLink>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
