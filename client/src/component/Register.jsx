
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import graphicImage from '../assets/img/Login/graphic15.svg';
import logoImage from '../assets/img/logo/NUMORA.png';
import { API_URL } from '../config/api';

const Register = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isLoading) return;

    const form = new FormData(event.currentTarget);

    setError('');
    setIsLoading(true);

    try {
      const response = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: form.get('name').trim(),
          email: form.get('email').trim(),
          password: form.get('password'),
          grade: Number(form.get('grade')),
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          Object.values(data.errors || {}).flat().join(' ') ||
          data.message ||
          'Registration failed'
        );
      }

      navigate('/start-learning', { replace: true });
    } catch (error) {
      setError(error.message || 'Unable to register. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen min-h-dvh w-full overflow-x-hidden bg-[#F7F9FF]">
      <div className="flex min-h-screen min-h-dvh w-full flex-col min-[1024px]:flex-row">

        {/* Illustration Section */}
        <section className="relative hidden min-[1024px]:flex min-[1024px]:w-1/2 min-[1024px]:min-h-screen items-center justify-center overflow-hidden bg-[#EAF0FF] px-8 py-12 xl:px-12">

          <div className="absolute -left-24 -top-24 h-80 w-80 rounded-full bg-blue-200/40 blur-3xl" />

          <div className="absolute -bottom-20 -right-16 h-80 w-80 rounded-full bg-purple-200/40 blur-3xl" />

          <div className="relative z-10 flex w-full max-w-2xl flex-col items-center justify-center">

            <img
              src={graphicImage}
              alt="Children learning mathematics"
              className="h-auto max-h-[65vh] w-full max-w-[580px] object-contain"
            />

            <div className="mt-5 max-w-lg text-center">
              <h2 className="text-2xl font-bold leading-tight text-slate-800 xl:text-3xl">
                Learning Maths Can Be Fun!
              </h2>

              <p className="mt-3 text-sm leading-relaxed text-slate-600 xl:text-base">
                Explore, practise and improve your mathematics skills
                with your own AI Math Tutor.
              </p>
            </div>

          </div>
        </section>

        {/* Registration Section */}
        <section className="flex min-h-screen min-h-dvh w-full flex-1 items-center justify-center px-5 py-8 sm:px-8 sm:py-12 md:px-12 min-[1024px]:w-1/2 min-[1024px]:px-8 xl:px-12">

          <div className="w-full max-w-[460px]">

            {/* Logo */}
            <div className="mb-7 flex justify-center sm:mb-9">
              <Link to="/" className="inline-flex items-center justify-center">
                <img
                  src={logoImage}
                  alt="Numora Logo"
                  className="h-auto w-36 object-contain sm:w-40 md:w-44"
                />
              </Link>
            </div>

            {/* Heading */}
            <div className="mb-7 text-center sm:mb-8">

              <h1 className="text-2xl font-bold leading-tight tracking-tight text-slate-800 sm:text-3xl md:text-[34px]">
                Start Learning with Your AI Math Tutor!
              </h1>

              <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate-500 sm:text-base">
                Create your account and start improving your maths skills with AI.
              </p>

            </div>

            {/* Registration Form */}
            <form onSubmit={handleSubmit} className="w-full space-y-4 sm:space-y-5">

              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-relaxed text-red-600"
                >
                  {error}
                </div>
              )}

              {/* Full Name */}
              <div>
                <label
                  htmlFor="name"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Full Name
                </label>

                <input
                  id="name"
                  type="text"
                  name="name"
                  placeholder="Enter your full name"
                  aria-label="Full name"
                  minLength={2}
                  maxLength={100}
                  autoComplete="name"
                  required
                  className="h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-base text-slate-800 outline-none transition placeholder:text-slate-400 hover:border-blue-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 sm:h-[52px]"
                />
              </div>

              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Email Address
                </label>

                <input
                  id="email"
                  type="email"
                  name="email"
                  placeholder="Enter your email address"
                  aria-label="Email address"
                  autoComplete="email"
                  required
                  className="h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-base text-slate-800 outline-none transition placeholder:text-slate-400 hover:border-blue-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 sm:h-[52px]"
                />
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Password
                </label>

                <input
                  id="password"
                  type="password"
                  name="password"
                  placeholder="Create a password"
                  aria-label="Password"
                  minLength={6}
                  maxLength={72}
                  autoComplete="new-password"
                  required
                  className="h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-base text-slate-800 outline-none transition placeholder:text-slate-400 hover:border-blue-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 sm:h-[52px]"
                />
              </div>

              {/* Grade */}
              <div>
                <label
                  htmlFor="grade"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Grade
                </label>

                <select
                  id="grade"
                  name="grade"
                  required
                  defaultValue=""
                  className="h-12 w-full cursor-pointer rounded-xl border border-slate-200 bg-white px-4 text-base text-slate-600 outline-none transition hover:border-blue-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 sm:h-[52px]"
                >
                  <option value="" disabled>
                    Select your grade
                  </option>

                  {[1, 2, 3, 4, 5, 6].map((grade) => (
                    <option key={grade} value={grade}>
                      Grade {grade}
                    </option>
                  ))}
                </select>
              </div>

              {/* Buttons */}
              <div className="flex flex-col gap-3 pt-2 sm:flex-row">

                <button
                  id="submit"
                  type="submit"
                  disabled={isLoading}
                  className="flex h-12 w-full flex-1 items-center justify-center rounded-xl bg-blue-600 px-6 text-base font-semibold text-white shadow-md shadow-blue-600/20 transition hover:bg-blue-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 sm:h-[52px]"
                >
                  {isLoading ? 'Registering...' : 'Register'}
                </button>

                <Link
                  to="/login"
                  className="flex h-12 w-full flex-1 items-center justify-center rounded-xl border-2 border-blue-600 bg-white px-6 text-base font-semibold text-blue-600 transition hover:bg-blue-50 active:scale-[0.98] sm:h-[52px]"
                >
                  Login
                </Link>

              </div>

            </form>

            <p className="mt-7 text-center text-xs leading-relaxed text-slate-400 sm:text-sm">
              Start your mathematics learning journey with Numora.
            </p>

          </div>
        </section>

      </div>
    </main>
  );
};

export default Register;
