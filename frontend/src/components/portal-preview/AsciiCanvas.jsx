import { useRef, useEffect } from 'react';
import { ASCII_CONSTANTS } from '../../data/menteeDashboard';

export const AsciiCanvas = ({ videoRef, mode = 'login', active = true, className = '' }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!active) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let running = true;
    let rafId = null;
    let lastTime = 0;
    let cellW = ASCII_CONSTANTS.CELL_W_DESKTOP;
    let cellH = ASCII_CONSTANTS.CELL_H_DESKTOP;
    let cols = 0;
    let rows = 0;

    const off = document.createElement('canvas');
    const offCtx = off.getContext('2d', { willReadFrequently: true });

    function resize() {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      cellW = rect.width < ASCII_CONSTANTS.MOBILE_BREAKPOINT
        ? ASCII_CONSTANTS.CELL_W_MOBILE
        : ASCII_CONSTANTS.CELL_W_DESKTOP;
      cellH = rect.width < ASCII_CONSTANTS.MOBILE_BREAKPOINT
        ? ASCII_CONSTANTS.CELL_H_MOBILE
        : ASCII_CONSTANTS.CELL_H_DESKTOP;

      cols = Math.ceil(rect.width / cellW);
      rows = Math.ceil(rect.height / cellH);

      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      off.width = cols;
      off.height = rows;
    }

    const ro = new ResizeObserver(() => {
      resize();
    });
    ro.observe(canvas);
    resize();

    function fract(n) {
      return n - Math.floor(n);
    }

    function loop(t) {
      if (!running) return;
      rafId = requestAnimationFrame(loop);

      if (t - lastTime < ASCII_CONSTANTS.FRAME_INTERVAL_MS) return;
      lastTime = t;

      const video = videoRef?.current;
      if (!video || video.readyState < 2 || cols === 0 || rows === 0) return;

      try {
        const vw = video.videoWidth || 1920;
        const vh = video.videoHeight || 1080;
        const cw = canvas.clientWidth;
        const ch = canvas.clientHeight;
        if (!cw || !ch) return;

        const videoRatio = vw / vh;
        const canvasRatio = cw / ch;

        let sx, sy, sw, sh;
        if (canvasRatio > videoRatio) {
          sw = vw;
          sh = vw / canvasRatio;
          sx = 0;
          sy = (vh - sh) / 2;
        } else {
          sh = vh;
          sw = vh * canvasRatio;
          sx = (vw - sw) / 2;
          sy = 0;
        }

        offCtx.drawImage(video, sx, sy, sw, sh, 0, 0, cols, rows);
        const imgData = offCtx.getImageData(0, 0, cols, rows);
        const data = imgData.data;

        ctx.clearRect(0, 0, cw, ch);
        ctx.font = `500 ${cellH - 1}px "Geist Mono", monospace`;
        ctx.textBaseline = 'top';
        ctx.textAlign = 'center';

        let idx = 0;
        for (let y = 0; y < rows; y++) {
          const py = y * cellH;
          for (let x = 0; x < cols; x++) {
            const r = data[idx];
            const g = data[idx + 1];
            const b = data[idx + 2];
            idx += 4;

            const L = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
            const warm = r - b;
            const k = fract(Math.sin(x * 127.1 + y * 311.7) * 43758.545);
            const px = x * cellW + cellW / 2;

            if (mode === 'login') {
              if (L < 0.27) {
                ctx.fillStyle = 'rgba(8,16,30,.52)';
                ctx.fillRect(x * cellW, py, cellW, cellH);
                const charIdx = (Math.floor(k * 8 + L * 20) & 7);
                ctx.fillStyle = 'rgba(205,224,236,.5)';
                ctx.fillText(ASCII_CONSTANTS.CHARS_LOGIN_DARK[charIdx], px, py);
              } else if (warm > 20 && L < 0.70) {
                const charIdx = (Math.floor(k * 3 + L * 14) & 7);
                const alpha = 0.24 + (0.70 - L) * 0.55;
                ctx.fillStyle = `rgba(255,255,255,${alpha.toFixed(3)})`;
                ctx.fillText(ASCII_CONSTANTS.CHARS_LOGIN_WARM[charIdx], px, py);
              } else if (L > 0.60) {
                if (k >= 0.18) {
                  ctx.fillStyle = 'rgba(255,255,255,.46)';
                  ctx.fillText('.', px, py - 2);
                }
              } else if (k > 0.45) {
                ctx.fillStyle = 'rgba(255,255,255,.26)';
                ctx.fillText(L < 0.4 ? ':' : '.', px, py - 1);
              }
            } else if (mode === 'dashboard') {
              if (warm < 14 || L < 0.56) continue;
              const chChar = k > 0.7 ? '+' : (k > 0.35 ? ':' : '.');
              ctx.fillStyle = L > 0.8 ? 'rgba(255,255,255,.34)' : 'rgba(92,112,104,.30)';
              ctx.fillText(chChar, px, py);
            }
          }
        }
      } catch {
        if (canvas) canvas.style.display = 'none';
        running = false;
        if (rafId) cancelAnimationFrame(rafId);
      }
    }

    rafId = requestAnimationFrame(loop);

    return () => {
      running = false;
      if (rafId) cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [videoRef, mode, active]);

  return <canvas ref={canvasRef} className={`gdgp-ascii-canvas ${className}`} />;
};
