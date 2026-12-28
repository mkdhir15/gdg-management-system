import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ROLE_DASHBOARD_ROUTES } from '../../data/roles';
import gdgLogo from '../../assets/gdgmmdu-logo.jpg';
import loginLogo from '../../assets/login-logo.jpg';
import { InputGroup } from '../../App';

export const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [showPassword, setShowPassword] = useState(false);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [errors, setErrors] = useState({});
  const [statusFeedback, setStatusFeedback] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const clearErrors = () => {
    setErrors({});
    setStatusFeedback(null);
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    clearErrors();

    const newErrors = {};
    if (!loginEmail.trim()) {
      newErrors.email = 'Institutional email is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(loginEmail.trim())) {
      newErrors.email = 'Please provide a valid email format.';
    }

    if (!loginPassword) {
      newErrors.password = 'Password is required to authenticate.';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await login({
        email: loginEmail.trim(),
        password: loginPassword,
      });

      if (res?.success && res?.user) {
        setStatusFeedback({
          type: 'success',
          message: `Authenticated as ${res.user.name} (${res.user.role}). Redirecting to workspace...`,
        });

        const targetRoute = ROLE_DASHBOARD_ROUTES[res.user.role] || '/mentee/dashboard';
        setTimeout(() => {
          navigate(targetRoute);
        }, 400);
      } else {
        setStatusFeedback({
          type: 'error',
          message: res?.error || 'Invalid email or password.',
        });
      }
    } catch {
      setStatusFeedback({
        type: 'error',
        message: 'Authentication failed. Please check your credentials and try again.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white flex flex-col lg:flex-row antialiased selection:bg-[#4285F4]/30">
      <section
        className="hidden lg:flex lg:w-[52%] xl:w-[54%] relative overflow-hidden p-6 xl:p-8 flex-col justify-between"
        aria-label="GDG MMDU Workspace Visual Hero"
      >
        <div className="relative w-full h-full rounded-3xl overflow-hidden flex flex-col justify-between p-8 xl:p-10 border border-white/10 shadow-2xl">
          <video
            src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260506_081238_406ed0e3-5d83-436e-a512-0bbff7ec5b95.mp4"
            autoPlay
            muted
            loop
            playsInline
            className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none"
          />

          <div className="relative z-10 flex items-center justify-between">
            <Link
              to="/"
              className="inline-flex items-center gap-3 bg-black/80 hover:bg-black/95 backdrop-blur-md border border-white/15 px-4 py-2.5 rounded-2xl transition-all shadow-lg group"
            >
              <img
                src={gdgLogo}
                alt="GDG MMDU Logo"
                className="h-8 w-auto object-contain rounded-md"
              />
              <div className="text-left">
                <div className="text-xs font-bold text-white tracking-tight flex items-center gap-1.5">
                  <span>GDG MMDU</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-[#4285F4]" />
                </div>
                <div className="text-[10px] text-zinc-300 font-medium leading-none">
                  Management System
                </div>
              </div>
            </Link>

            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-white/90 hover:text-white bg-black/75 hover:bg-black/90 backdrop-blur-md border border-white/15 px-3.5 py-2 rounded-full transition-all shadow-sm"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Overview</span>
            </Link>
          </div>

          <div className="relative z-10 flex-1 flex items-center justify-center p-6 sm:p-10 pb-12">
            <img
              src={loginLogo}
              alt="Google Developer Groups On Campus - Maharishi Markandeshwar (Deemed to be University)"
              className="w-full max-w-md xl:max-w-lg max-h-[72%] object-contain select-none drop-shadow-2xl"
            />
          </div>
        </div>
      </section>

      <main className="flex-1 flex flex-col justify-center items-center px-4 sm:px-8 lg:px-12 py-8 lg:py-12 overflow-y-auto">
        <div className="w-full max-w-md space-y-6">
          <div className="flex lg:hidden items-center justify-between pb-2 border-b border-white/10">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <img
                src={gdgLogo}
                alt="GDG MMDU Logo"
                className="h-8 w-auto object-contain rounded-md"
              />
              <div className="text-left">
                <div className="text-xs font-bold text-white flex items-center gap-1">
                  <span>GDG MMDU</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-[#4285F4]" />
                </div>
                <div className="text-[10px] text-zinc-400 font-medium leading-none">
                  Management System
                </div>
              </div>
            </Link>

            <Link
              to="/"
              className="text-xs text-zinc-400 hover:text-white inline-flex items-center gap-1 font-medium"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </Link>
          </div>

          <div className="text-left space-y-1">
            <h2 className="text-2xl font-bold tracking-tight text-white">
              Welcome back
            </h2>
            <p className="text-xs sm:text-sm text-zinc-400">
              Sign in to access your GDG MMDU workspace.
            </p>
          </div>

          {statusFeedback && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className={`p-3.5 rounded-xl border text-xs flex items-start gap-2.5 ${
                statusFeedback.type === 'success'
                  ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-300'
                  : statusFeedback.type === 'error'
                  ? 'bg-rose-950/40 border-rose-500/30 text-rose-300'
                  : 'bg-blue-950/40 border-blue-500/30 text-blue-300'
              }`}
            >
              {statusFeedback.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              )}
              <div className="leading-relaxed flex-1">{statusFeedback.message}</div>
            </motion.div>
          )}

          <form onSubmit={handleLoginSubmit} className="space-y-4" noValidate>
            <InputGroup
              label="Institutional Email"
              placeholder="e.g. yourname@mmumullana.org"
              type="email"
              id="login-email"
              name="email"
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
              error={errors.email}
              required
              autoComplete="email"
            />

            <InputGroup
              label="Password"
              placeholder="Enter your password"
              type={showPassword ? 'text' : 'password'}
              id="login-password"
              name="password"
              value={loginPassword}
              onChange={(e) => setLoginPassword(e.target.value)}
              error={errors.password}
              required
              autoComplete="current-password"
              rightElement={
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-zinc-400 hover:text-white p-1 transition-colors cursor-pointer"
                  title={showPassword ? 'Hide password' : 'Show password'}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              }
            />

            <div className="flex items-center justify-between text-xs pt-1">
              <label className="flex items-center gap-2 cursor-pointer text-zinc-300 hover:text-white select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded border-white/20 bg-[#1A1A1A] text-[#4285F4] focus:ring-[#4285F4]/30 focus:ring-offset-0 cursor-pointer"
                />
                <span>Remember me</span>
              </label>

              <a
                href="mailto:mmdu.dsc@gmail.com?subject=Password%20Reset%20Request"
                className="text-zinc-400 hover:text-white transition-colors"
              >
                Forgot password?
              </a>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full h-12 bg-[#4285F4] hover:bg-[#1a73e8] text-white font-semibold text-sm rounded-xl transition-all flex items-center justify-center gap-2 shadow-sm hover:shadow active:scale-[0.99] disabled:opacity-60 cursor-pointer"
            >
              {isSubmitting ? (
                <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <span>Log In</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            <div className="text-center text-xs text-zinc-400 pt-2">
              <p>
                Accounts are created by the GDGoC admin team. Need access?{' '}
                <a
                  href="mailto:mmdu.dsc@gmail.com"
                  className="text-[#4285F4] hover:text-blue-400 font-semibold underline underline-offset-4 cursor-pointer"
                >
                  Contact the team
                </a>
              </p>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
};
