import { useState, useRef } from 'react';
import { MEDIA, LOGO_URL, LOGIN_IMAGE_URL } from '../../data/menteeDashboard';
import { LogoSlot } from './LogoSlot';
import { AsciiCanvas } from './AsciiCanvas';

export const SignInScene = ({
  ready = false,
  isLeaving = false,
  onSignIn,
  castleVideoRef,
  active = true,
}) => {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const passwordInputRef = useRef(null);

  const handleToggleEye = (e) => {
    e.preventDefault();
    setShowPassword((prev) => !prev);
    if (passwordInputRef.current) {
      passwordInputRef.current.focus();
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (onSignIn) {
      onSignIn({ email, password });
    }
  };

  const hasRealLogo = Boolean(LOGO_URL && LOGO_URL.trim() !== '');

  return (
    <main className={`gdgp-auth ${ready ? 'ready' : ''} ${isLeaving ? 'leaving' : ''}`} aria-label="Sign in stage">
      <div className="gdgp-stage">
        <video
          ref={castleVideoRef}
          className="gdgp-stage-video"
          src={MEDIA.castle.video}
          poster={MEDIA.castle.poster}
          crossOrigin="anonymous"
          muted
          loop
          playsInline
          preload="auto"
          autoPlay
        />
        <AsciiCanvas videoRef={castleVideoRef} mode="login" active={active} />

        <section className="gdgp-card gdgp-no-scroll" aria-label="Sign in card">
          {/* Left half: Brand image panel */}
          <div className="gdgp-card-media" aria-label="GDG MMDU Brand Graphic">
            <img
              src={LOGIN_IMAGE_URL}
              alt="Google Developer Groups On Campus - MMDU"
              className="gdgp-login-img"
              draggable="false"
              width="500"
              height="242"
            />
          </div>

          {/* Right half: Credentials form */}
          <div className="gdgp-card-form-pane">
            <div className={`gdgp-card-tile ${hasRealLogo ? 'has-real-logo' : ''}`}>
              <LogoSlot
                style={{
                  width: hasRealLogo ? '100%' : '24px',
                  height: hasRealLogo ? '100%' : '24px',
                }}
              />
            </div>

            <h1>Welcome back</h1>
            <p className="gdgp-card-sub">Mentoring, tasks, meetings. One portal.</p>

          <form className="gdgp-auth-form" onSubmit={handleSubmit} noValidate autoCapitalize="off" autoComplete="off">
            <label className="gdgp-field">
              <div className="gdgp-field-inner">
                <input
                  type="email"
                  placeholder="you@example.com"
                  spellCheck="false"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </label>

            <label className="gdgp-field">
              <div className="gdgp-field-inner">
                <input
                  ref={passwordInputRef}
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="gdgp-eye-btn"
                  onClick={handleToggleEye}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                </button>
              </div>
            </label>

            <button type="submit" className="gdgp-btn-submit">
              Sign in
            </button>
          </form>

          <p className="gdgp-card-footer">
            No access yet? <a href="mailto:mmdu.dsc@gmail.com">Contact the team</a>
          </p>
          </div>
        </section>
      </div>

      <footer className="gdgp-legal">
        GDG on Campus · Maharishi Markandeshwar (Deemed to be University)
      </footer>
    </main>
  );
};
