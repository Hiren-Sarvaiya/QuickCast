import { Link } from "react-router-dom";
import { isLoggedIn } from "../utils/auth";

export default function Home() {
  const loggedIn = isLoggedIn();

  return (
    <div className='page-wrap page-wrap-center'>
      <div className='w-full max-w-6xl'>
        <section className='relative overflow-hidden rounded-3xl border border-white/60 bg-white/75 p-8 shadow-xl backdrop-blur sm:p-12'>
          <div className='absolute -right-12 -top-12 h-44 w-44 rounded-full bg-amber-300/50 blur-2xl' />
          <div className='absolute -bottom-16 -left-10 h-44 w-44 rounded-full bg-cyan-300/40 blur-2xl' />
          <p className='mb-3 inline-flex rounded-full bg-slate-900 px-3 py-1 text-xs font-bold tracking-wide text-white'>
            Fast. Visual. Secure.
          </p>
          <h1 className='text-4xl font-black leading-tight text-slate-900 sm:text-5xl'>
            Polls That Feel
            <span className='block bg-linear-to-r from-cyan-600 via-blue-600 to-amber-500 bg-clip-text text-transparent'>
              alive, not basic.
            </span>
          </h1>
          <p className='mt-4 max-w-2xl text-base text-slate-700 sm:text-lg'>
            Create colorful live polls, protect vote integrity with OTP
            verification, and reveal results on your terms.
          </p>
          <div className='mt-8 flex flex-wrap gap-3'>
            {loggedIn ? (
              <>
                <Link
                  className='rounded-full bg-slate-900 px-5 py-3 text-sm font-bold text-white transition hover:bg-slate-700'
                  to='/dashboard'
                >
                  Open Dashboard
                </Link>
                <Link
                  className='rounded-full bg-white px-5 py-3 text-sm font-bold text-slate-900 ring-1 ring-slate-300 transition hover:bg-slate-100'
                  to='/poll/create'
                >
                  Create Poll
                </Link>
              </>
            ) : (
              <>
                <Link
                  className='rounded-full bg-slate-900 px-5 py-3 text-sm font-bold text-white transition hover:bg-slate-700'
                  to='/register'
                >
                  Get Started Free
                </Link>
                <Link
                  className='rounded-full bg-white px-5 py-3 text-sm font-bold text-slate-900 ring-1 ring-slate-300 transition hover:bg-slate-100'
                  to='/login'
                >
                  Login
                </Link>
              </>
            )}
          </div>
        </section>

        <section className='mt-8 grid gap-4 sm:grid-cols-3'>
          <article className='rounded-2xl border border-cyan-100 bg-cyan-50/80 p-5 shadow'>
            <h2 className='text-lg font-black text-cyan-900'>
              OTP Protected Votes
            </h2>
            <p className='mt-2 text-sm text-cyan-800'>
              Every critical action can require OTP validation for cleaner,
              safer polling.
            </p>
          </article>
          <article className='rounded-2xl border border-amber-100 bg-amber-50/80 p-5 shadow'>
            <h2 className='text-lg font-black text-amber-900'>
              Reveal When Ready
            </h2>
            <p className='mt-2 text-sm text-amber-800'>
              Keep suspense with manual reveal or show results instantly from
              poll setup.
            </p>
          </article>
          <article className='rounded-2xl border border-violet-100 bg-violet-50/80 p-5 shadow'>
            <h2 className='text-lg font-black text-violet-900'>Join by Code</h2>
            <p className='mt-2 text-sm text-violet-800'>
              Lightweight flow for participants: enter code, verify OTP, cast
              your vote.
            </p>
          </article>
        </section>
      </div>
    </div>
  );
}
