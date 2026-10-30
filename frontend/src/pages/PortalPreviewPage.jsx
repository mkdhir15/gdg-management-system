import { useState, useEffect, useRef } from 'react';
import '../styles/portal-preview.css';
import { DATA } from '../data/menteeDashboard';
import { SignInScene } from '../components/portal-preview/SignInScene';
import { MenteeDashboardScene } from '../components/portal-preview/MenteeDashboardScene';

export const PortalPreviewPage = () => {
  const [ready, setReady] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);
  const [dashboardOn, setDashboardOn] = useState(false);
  const [activeScene, setActiveScene] = useState('login'); // 'login' | 'dashboard'

  const castleVideoRef = useRef(null);
  const skyVideoRef = useRef(null);

  // Document title and font ready intro resolution
  useEffect(() => {
    document.title = 'GDG Management System - Sign in';

    let timer = null;
    let fallbackTimer = null;

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        timer = setTimeout(() => {
          setReady(true);
        }, 900);
      });
    }

    fallbackTimer = setTimeout(() => {
      setReady(true);
    }, 2600);

    return () => {
      if (timer) clearTimeout(timer);
      if (fallbackTimer) clearTimeout(fallbackTimer);
    };
  }, []);

  // Handle Tab visibility changes
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        if (activeScene === 'login') {
          castleVideoRef.current?.play().catch(() => {});
        } else {
          skyVideoRef.current?.play().catch(() => {});
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [activeScene]);

  // Transition from Sign In to Mentee Dashboard
  const handleSignIn = () => {
    if (isLeaving) return;
    setIsLeaving(true);

    // Start sky video
    skyVideoRef.current?.play().catch(() => {});

    setTimeout(() => {
      setDashboardOn(true);
      setActiveScene('dashboard');
      document.title = `GDG Management System - ${DATA.user.name}`;

      if (castleVideoRef.current) {
        castleVideoRef.current.pause();
      }
    }, 520);
  };

  return (
    <div className="gdgp-portal">
      <SignInScene
        ready={ready}
        isLeaving={isLeaving}
        onSignIn={handleSignIn}
        castleVideoRef={castleVideoRef}
        active={activeScene === 'login'}
      />

      <MenteeDashboardScene
        isOn={dashboardOn}
        skyVideoRef={skyVideoRef}
        active={activeScene === 'dashboard'}
      />
    </div>
  );
};

export default PortalPreviewPage;
