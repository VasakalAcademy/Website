import React, { useState, useEffect, useRef, useCallback, useImperativeHandle } from "react";
import { motion, AnimatePresence, MotionConfig } from "framer-motion";
import { X, Rocket, Sparkles, Crown, Volume2, VolumeX, Star } from "lucide-react";
import confetti from "canvas-confetti";
import {
  isNewYearSeason,
  getNewYearNumber,
  getMsUntilNextNewYearMidnight,
  MAX_NEWYEAR_ROCKETS,
  MAX_NEWYEAR_PARTICLES
} from "../data/newYearSchedule";

const SOFT_EASE = [0.22, 1, 0.36, 1];

// Gala champagne, gold, electric cyan & royal violet palette (distinct from Diwali & Christmas)
const ROCKET_PALETTES = [
  ["#FDE68A", "#F59E0B", "#FFFBEB"], // Champagne Gold
  ["#A78BFA", "#C4B5FD", "#F5F3FF"], // Royal Violet
  ["#38BDF8", "#BAE6FD", "#FFFFFF"], // Ice Cyan
  ["#F472B6", "#FBCFE8", "#FEF08A"], // Rose Shimmer
  ["#34D399", "#A7F3D0", "#FDE68A"]  // Mint Gold
];

const prefersReducedMotionNow = () =>
  typeof window !== "undefined" &&
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

// Client-side Web Audio API rocket launching (whoosh + whistle) & blasting (boom + crackle) synth
class RocketAudioSynth {
  constructor() {
    this.ctx = null;
    this.isMuted = true;
    this.noiseBuffer = null;
  }

  getNoiseBuffer() {
    if (!this.ctx) return null;
    if (!this.noiseBuffer) {
      const length = Math.floor(this.ctx.sampleRate * 0.65);
      const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buffer;
    }
    return this.noiseBuffer;
  }

  async init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      try {
        await this.ctx.resume();
      } catch {
        // Autoplay restriction handled silently
      }
    }
  }

  async playLaunch() {
    if (this.isMuted) return;
    try {
      await this.init();
      if (!this.ctx || this.ctx.state !== "running") return;

      const now = this.ctx.currentTime;
      const noiseBuffer = this.getNoiseBuffer();

      // 1. Ignition fizz / upward air whoosh
      if (noiseBuffer) {
        const whoosh = this.ctx.createBufferSource();
        whoosh.buffer = noiseBuffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.Q.setValueAtTime(1.6, now);
        filter.frequency.setValueAtTime(420, now);
        filter.frequency.exponentialRampToValueAtTime(2800, now + 0.44);

        const whooshGain = this.ctx.createGain();
        whooshGain.gain.setValueAtTime(0.001, now);
        whooshGain.gain.linearRampToValueAtTime(0.11, now + 0.05);
        whooshGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.48);

        whoosh.connect(filter);
        filter.connect(whooshGain);
        whooshGain.connect(this.ctx.destination);
        whoosh.start(now);
        whoosh.stop(now + 0.5);
      }

      // 2. Classic rising sky-rocket whistle
      const osc = this.ctx.createOscillator();
      const harmonic = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const startPitch = 280 + Math.random() * 90;

      osc.type = "sine";
      osc.frequency.setValueAtTime(startPitch, now);
      osc.frequency.exponentialRampToValueAtTime(startPitch * 4.8, now + 0.46);

      harmonic.type = "triangle";
      harmonic.frequency.setValueAtTime(startPitch * 1.5, now);
      harmonic.frequency.exponentialRampToValueAtTime(startPitch * 6.5, now + 0.46);

      const harmonicGain = this.ctx.createGain();
      harmonicGain.gain.setValueAtTime(0.015, now);
      harmonicGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.46);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.06, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.48);

      osc.connect(gain);
      harmonic.connect(harmonicGain);
      harmonicGain.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      harmonic.start(now);
      osc.stop(now + 0.5);
      harmonic.stop(now + 0.5);
    } catch {
      // Ignored safely
    }
  }

  async playBurst() {
    if (this.isMuted) return;
    try {
      await this.init();
      if (!this.ctx || this.ctx.state !== "running") return;

      const now = this.ctx.currentTime;

      // 1. Deep sub-bass firework boom thump
      const boom = this.ctx.createOscillator();
      const boomGain = this.ctx.createGain();
      boom.type = "sine";
      boom.frequency.setValueAtTime(145, now);
      boom.frequency.exponentialRampToValueAtTime(36, now + 0.36);
      boomGain.gain.setValueAtTime(0.28, now);
      boomGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.4);
      boom.connect(boomGain);
      boomGain.connect(this.ctx.destination);
      boom.start(now);
      boom.stop(now + 0.42);

      // 2. Main explosive noise blast body
      const noiseBuffer = this.getNoiseBuffer();
      if (noiseBuffer) {
        const blast = this.ctx.createBufferSource();
        blast.buffer = noiseBuffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(1250, now);
        filter.frequency.exponentialRampToValueAtTime(95, now + 0.55);

        const blastGain = this.ctx.createGain();
        blastGain.gain.setValueAtTime(0.32, now);
        blastGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.58);

        blast.connect(filter);
        filter.connect(blastGain);
        blastGain.connect(this.ctx.destination);
        blast.start(now);
        blast.stop(now + 0.6);
      }

      // 3. Aerial crackle pops tail
      const popCount = 5 + Math.floor(Math.random() * 3);
      for (let j = 0; j < popCount; j++) {
        const popTime = now + 0.08 + j * 0.055 + Math.random() * 0.03;
        const popOsc = this.ctx.createOscillator();
        const popGain = this.ctx.createGain();
        popOsc.type = "square";
        popOsc.frequency.setValueAtTime(950 + Math.random() * 900, popTime);
        popGain.gain.setValueAtTime(0.035, popTime);
        popGain.gain.exponentialRampToValueAtTime(0.0001, popTime + 0.035);
        popOsc.connect(popGain);
        popGain.connect(this.ctx.destination);
        popOsc.start(popTime);
        popOsc.stop(popTime + 0.04);
      }
    } catch {
      // Ignored safely
    }
  }

  dispose() {
    this.noiseBuffer = null;
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}

/**
 * Full-screen multi-style New Year rocket crackers canvas (Chrysanthemum, Double Ring, Palm Willow).
 */
const NewYearRocketCanvas = ({ ref, audioRef }) => {
  const canvasRef = useRef(null);
  const rocketsRef = useRef([]);
  const particlesRef = useRef([]);
  const rafRef = useRef(null);
  const sizeRef = useRef({ w: 1024, h: 768 });
  const pendingTimersRef = useRef(new Set());

  const spawnRocket = useCallback((customX = null, forceUserLaunch = false) => {
    if (!forceUserLaunch && prefersReducedMotionNow()) return;
    if (rocketsRef.current.length >= MAX_NEWYEAR_ROCKETS) {
      if (!forceUserLaunch) return;
      rocketsRef.current.shift();
    }

    const { w, h } = sizeRef.current;
    const palette = ROCKET_PALETTES[Math.floor(Math.random() * ROCKET_PALETTES.length)];
    const styles = ["chrysanthemum", "doubleRing", "willow"];
    const style = styles[Math.floor(Math.random() * styles.length)];

    const startX = customX !== null ? customX : w * 0.14 + Math.random() * (w * 0.72);
    const targetY = h * 0.12 + Math.random() * (h * 0.34);
    const speed = 11.5 + Math.random() * 4;
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * 0.24;

    rocketsRef.current.push({
      x: startX,
      y: h + 6,
      vx: Math.cos(angle) * speed * 0.65,
      vy: Math.sin(angle) * speed,
      targetY,
      palette,
      style,
      trail: []
    });

    if (audioRef.current && !audioRef.current.isMuted) {
      audioRef.current.playLaunch();
    }
  }, [audioRef]);

  const explodeRocket = useCallback((rocket) => {
    if (particlesRef.current.length >= MAX_NEWYEAR_PARTICLES) return;

    const { x, y, palette, style } = rocket;
    const room = Math.max(0, MAX_NEWYEAR_PARTICLES - particlesRef.current.length);

    if (style === "doubleRing") {
      const outerCount = Math.min(34, room);
      for (let i = 0; i < outerCount; i++) {
        const angle = (Math.PI * 2 * i) / outerCount;
        const speed = 5.4 + Math.random() * 0.5;
        particlesRef.current.push({
          x, y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color: palette[0],
          alpha: 1,
          decay: 0.015 + Math.random() * 0.006,
          gravity: 0.06,
          friction: 0.96,
          size: 2.3,
          trail: []
        });
      }
      const innerRoom = Math.max(0, MAX_NEWYEAR_PARTICLES - particlesRef.current.length);
      const innerCount = Math.min(20, innerRoom);
      for (let i = 0; i < innerCount; i++) {
        const angle = (Math.PI * 2 * i) / innerCount;
        const speed = 2.9 + Math.random() * 0.35;
        particlesRef.current.push({
          x, y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color: palette[2],
          alpha: 1,
          decay: 0.018 + Math.random() * 0.006,
          gravity: 0.05,
          friction: 0.955,
          size: 1.9,
          trail: []
        });
      }
    } else if (style === "willow") {
      const count = Math.min(44, room);
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
        const speed = 2.4 + Math.random() * 3.1;
        particlesRef.current.push({
          x, y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color: i % 3 === 0 ? "#FDE68A" : palette[1],
          alpha: 1,
          decay: 0.011 + Math.random() * 0.005,
          gravity: 0.13,
          friction: 0.965,
          size: 2.1,
          trail: []
        });
      }
    } else {
      const count = Math.min(42, room);
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.2;
        const speed = 3.2 + Math.random() * 3.2;
        particlesRef.current.push({
          x, y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color: palette[i % palette.length],
          alpha: 1,
          decay: 0.016 + Math.random() * 0.008,
          gravity: 0.08,
          friction: 0.955,
          size: 2.2,
          trail: []
        });
      }
    }

    if (audioRef.current && !audioRef.current.isMuted) {
      audioRef.current.playBurst();
    }
  }, [audioRef]);

  const launchSalvoNow = useCallback((forceUserLaunch = false) => {
    if (!forceUserLaunch && prefersReducedMotionNow()) return;
    const { w } = sizeRef.current;
    const spread = [0.18, 0.36, 0.5, 0.66, 0.84];

    // First rocket launches synchronously for instant click feedback
    spawnRocket(w * spread[0], forceUserLaunch);

    // Remaining staggered rockets are tracked in a Set so rapid clicks NEVER cancel prior salvos
    spread.slice(1).forEach((ratio, idx) => {
      const id = setTimeout(() => {
        pendingTimersRef.current.delete(id);
        spawnRocket(sizeRef.current.w * ratio, forceUserLaunch);
      }, (idx + 1) * 140);
      pendingTimersRef.current.add(id);
    });
  }, [spawnRocket]);

  useImperativeHandle(ref, () => ({
    launchSalvo: (forceUserLaunch = true) => launchSalvoNow(forceUserLaunch)
  }), [launchSalvoNow]);

  // Clear pending staggered rocket timers only on unmount
  useEffect(() => {
    const timers = pendingTimersRef.current;
    return () => {
      timers.forEach(clearTimeout);
      timers.clear();
    };
  }, []);

  // Main animation loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const getViewportSize = () => ({
      w: Math.max(1, window.visualViewport?.width || window.innerWidth),
      h: Math.max(1, window.visualViewport?.height || window.innerHeight)
    });

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const next = getViewportSize();
      sizeRef.current = next;
      canvas.width = Math.floor(next.w * dpr);
      canvas.height = Math.floor(next.h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("orientationchange", resize);
    window.visualViewport?.addEventListener("resize", resize);

    let lastTimestamp = null;
    const handleVisibilityChange = () => {
      if (!document.hidden) lastTimestamp = null;
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    const loop = (timestamp) => {
      rafRef.current = requestAnimationFrame(loop);

      if (document.hidden) {
        lastTimestamp = null;
        return;
      }

      const dt = lastTimestamp === null
        ? 1
        : Math.min(Math.max((timestamp - lastTimestamp) / 16.667, 0.25), 3);
      lastTimestamp = timestamp;

      const { w, h } = sizeRef.current;

      // Soft trail fade without darkening the page underneath
      ctx.save();
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = `rgba(0, 0, 0, ${Math.min(0.24 * dt, 0.5)})`;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();

      ctx.save();
      ctx.globalCompositeOperation = "lighter";

      // Rockets
      for (let i = rocketsRef.current.length - 1; i >= 0; i--) {
        const r = rocketsRef.current[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 9) r.trail.shift();

        ctx.strokeStyle = r.palette[0];
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        r.trail.forEach((pt, idx) => {
          if (idx === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        });
        ctx.stroke();

        ctx.fillStyle = "#FFFFFF";
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.5, 0, Math.PI * 2);
        ctx.fill();

        r.x += r.vx * dt;
        r.y += r.vy * dt;
        r.vy += 0.06 * dt;

        if (r.y <= r.targetY || r.vy >= -0.8 || r.y < 24 || r.x < -20 || r.x > w + 20) {
          explodeRocket(r);
          rocketsRef.current.splice(i, 1);
        }
      }

      // Particles
      for (let i = particlesRef.current.length - 1; i >= 0; i--) {
        const p = particlesRef.current[i];
        p.trail.push({ x: p.x, y: p.y });
        if (p.trail.length > 5) p.trail.shift();

        const damp = Math.pow(p.friction, dt);
        p.vx *= damp;
        p.vy *= damp;
        p.vy += p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.alpha -= p.decay * dt;

        if (p.alpha <= 0 || p.y > h + 30) {
          particlesRef.current.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha));
        if (p.trail.length > 1) {
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(p.trail[0].x, p.trail[0].y);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
        }
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      ctx.restore();
    };

    rafRef.current = requestAnimationFrame(loop);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("resize", resize);
      window.removeEventListener("orientationchange", resize);
      window.visualViewport?.removeEventListener("resize", resize);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [explodeRocket]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-[60] pointer-events-none w-full h-full"
    />
  );
};

/**
 * Art-Deco Midnight Champagne New Year Wish Card & Floating Pill.
 */
const NewYearWishOverlay = ({ year }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [launchCount, setLaunchCount] = useState(0);

  const rocketCanvasRef = useRef(null);
  const audioRef = useRef(null);
  const volleyTimerRef = useRef(null);
  const userMutedRef = useRef(false);

  useEffect(() => {
    audioRef.current = new RocketAudioSynth();
    return () => {
      if (volleyTimerRef.current) clearInterval(volleyTimerRef.current);
      audioRef.current?.dispose();
      confetti.reset();
    };
  }, []);

  const fireConfetti = useCallback((options, force = false) => {
    if (!force && prefersReducedMotionNow()) return;
    confetti(options);
  }, []);

  const toggleSound = () => {
    const next = !soundEnabled;
    userMutedRef.current = !next;
    setSoundEnabled(next);
    if (audioRef.current) {
      audioRef.current.isMuted = !next;
      if (next) {
        audioRef.current.init();
      }
    }
  };

  const launchSalvo = useCallback(() => {
    // Explicit user click unlocks launch & blast audio automatically unless user muted it
    if (!userMutedRef.current && audioRef.current) {
      audioRef.current.isMuted = false;
      audioRef.current.init();
      if (!soundEnabled) {
        setSoundEnabled(true);
      }
    }

    setLaunchCount((c) => c + 1);
    rocketCanvasRef.current?.launchSalvo(true);

    const isCompact = window.innerWidth < 640;
    fireConfetti({
      particleCount: isCompact ? 45 : 75,
      spread: isCompact ? 78 : 100,
      origin: { y: 0.62, x: 0.5 },
      colors: ["#FDE68A", "#F59E0B", "#A78BFA", "#38BDF8", "#FFFFFF"],
      ticks: 190,
      scalar: isCompact ? 0.9 : 1.05,
      zIndex: 65
    }, true);
  }, [fireConfetti, soundEnabled]);

  // Opening rocket cracker show right after midnight activation or page load
  useEffect(() => {
    const startTimer = setTimeout(() => {
      setIsOpen(true);
      rocketCanvasRef.current?.launchSalvo(false);

      const isCompact = window.innerWidth < 640;
      const side = isCompact ? 26 : 45;
      fireConfetti({
        particleCount: side,
        angle: 60,
        spread: 65,
        origin: { x: 0.06, y: 0.8 },
        colors: ["#FDE68A", "#F59E0B", "#A78BFA", "#38BDF8"],
        zIndex: 65
      });
      fireConfetti({
        particleCount: side,
        angle: 120,
        spread: 65,
        origin: { x: 0.94, y: 0.8 },
        colors: ["#FDE68A", "#F59E0B", "#A78BFA", "#38BDF8"],
        zIndex: 65
      });

      // Automatic celebratory rocket volleys for ~9 seconds
      let rounds = 0;
      volleyTimerRef.current = setInterval(() => {
        rounds += 1;
        rocketCanvasRef.current?.launchSalvo(false);
        if (rounds >= 5 && volleyTimerRef.current) {
          clearInterval(volleyTimerRef.current);
          volleyTimerRef.current = null;
        }
      }, 1700);
    }, 450);

    return () => {
      clearTimeout(startTimer);
      if (volleyTimerRef.current) clearInterval(volleyTimerRef.current);
    };
  }, [fireConfetti]);

  const handleClose = useCallback(() => {
    setIsOpen(false);
    setMinimized(true);
  }, []);

  const handleReopen = () => {
    setMinimized(false);
    setIsOpen(true);
    rocketCanvasRef.current?.launchSalvo(true);
  };

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e) => {
      if (e.key === "Escape") handleClose();
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, handleClose]);

  return (
    <MotionConfig reducedMotion="user">
      {/* 1. Rocket Crackers Canvas (renders crisply above modal backdrop, pointer-events-none) */}
      <NewYearRocketCanvas
        ref={rocketCanvasRef}
        audioRef={audioRef}
      />

      {/* 2. Art-Deco Gala Midnight Champagne New Year Wish Card */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="newyear-wish-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: SOFT_EASE }}
            onClick={handleClose}
            style={{
              paddingTop: "max(0.75rem, env(safe-area-inset-top))",
              paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))",
              paddingLeft: "max(0.625rem, env(safe-area-inset-left))",
              paddingRight: "max(0.625rem, env(safe-area-inset-right))"
            }}
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto overscroll-contain bg-black/65 backdrop-blur-sm"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="newyear-wish-title"
              initial={{ scale: 0.88, opacity: 0, y: 26 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 18 }}
              transition={{ duration: 0.48, ease: SOFT_EASE }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-[min(94vw,33rem)] md:max-w-lg lg:max-w-xl my-auto overflow-hidden rounded-2xl sm:rounded-3xl text-center text-white border border-amber-200/40 shadow-[0_0_70px_rgba(245,158,11,0.28),0_0_45px_rgba(139,92,246,0.25)]"
              style={{
                background: "linear-gradient(155deg, #090614 0%, #170d2e 38%, #0c1226 70%, #2a1d06 100%)"
              }}
            >
              {/* Clipped Ambient Glows (zero ghost scrollbars) */}
              <div aria-hidden="true" className="absolute inset-0 overflow-hidden rounded-[inherit] pointer-events-none">
                <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-64 h-44 bg-amber-400/20 rounded-full blur-3xl" />
                <div className="absolute -bottom-20 -left-16 w-48 h-48 bg-violet-500/25 rounded-full blur-3xl" />
                <div className="absolute -bottom-16 -right-16 w-48 h-48 bg-sky-400/20 rounded-full blur-3xl" />
              </div>

              {/* Art-Deco Inner Gala Frame & Corner Brackets */}
              <div aria-hidden="true" className="absolute inset-2.5 sm:inset-3 rounded-xl sm:rounded-2xl border border-amber-200/20 pointer-events-none">
                <span className="absolute -top-px -left-px w-4 h-4 border-t-2 border-l-2 border-amber-300/75 rounded-tl-lg" />
                <span className="absolute -top-px -right-px w-4 h-4 border-t-2 border-r-2 border-amber-300/75 rounded-tr-lg" />
                <span className="absolute -bottom-px -left-px w-4 h-4 border-b-2 border-l-2 border-amber-300/75 rounded-bl-lg" />
                <span className="absolute -bottom-px -right-px w-4 h-4 border-b-2 border-r-2 border-amber-300/75 rounded-br-lg" />
              </div>

              {/* Top Controls */}
              <div className="absolute top-4 right-4 sm:top-5 sm:right-5 flex items-center gap-1.5 z-20">
                <button
                  type="button"
                  onClick={toggleSound}
                  title={soundEnabled ? "Mute Rocket Sounds" : "Enable Rocket Sounds"}
                  className="p-1.5 sm:p-2 rounded-full bg-white/10 hover:bg-white/20 text-amber-100 transition-colors duration-300 cursor-pointer"
                  aria-label="Toggle New Year rocket sounds"
                >
                  {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-white/65" />}
                </button>
                <button
                  type="button"
                  onClick={handleClose}
                  className="p-1.5 sm:p-2 rounded-full bg-white/10 hover:bg-white/20 text-white/80 hover:text-white transition-colors duration-300 cursor-pointer"
                  aria-label="Close New Year Greeting"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Inner Scrollable Content */}
              <div className="relative z-10 max-h-[calc(100dvh-1.5rem)] sm:max-h-[calc(100dvh-2.5rem)] overflow-y-auto overscroll-contain p-6 pt-13 sm:p-8 sm:pt-9 [@media(max-height:540px)]:p-5 [@media(max-height:540px)]:pt-11">
                {/* Crown Emblem & Label */}
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-300/12 border border-amber-200/35 text-amber-200 text-[10px] sm:text-xs font-semibold tracking-[0.2em] uppercase mb-3 sm:mb-4">
                  <Crown className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  <span>Cheers to New Beginnings</span>
                </div>

                {/* Giant Champagne Year Centerpiece */}
                <div className="flex items-center justify-center gap-3 sm:gap-4 mb-1">
                  <Star className="w-4 h-4 sm:w-5 sm:h-5 text-violet-300 fill-violet-300/40 shrink-0" />
                  <motion.div
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.6, ease: SOFT_EASE }}
                    className="text-5xl min-[400px]:text-6xl sm:text-7xl font-black tracking-[0.06em] font-heading leading-none bg-gradient-to-b from-amber-100 via-amber-300 to-yellow-600 bg-clip-text text-transparent drop-shadow-[0_6px_28px_rgba(245,158,11,0.4)] select-none"
                  >
                    {year}
                  </motion.div>
                  <Star className="w-4 h-4 sm:w-5 sm:h-5 text-sky-300 fill-sky-300/40 shrink-0" />
                </div>

                {/* Elegant Divider Line */}
                <div className="flex items-center justify-center gap-3 my-2.5 sm:my-3">
                  <span className="h-px w-12 sm:w-16 bg-gradient-to-r from-transparent to-amber-300/60" />
                  <Sparkles className="w-4 h-4 text-amber-200 shrink-0" />
                  <span className="h-px w-12 sm:w-16 bg-gradient-to-l from-transparent to-amber-300/60" />
                </div>

                {/* Main Heading */}
                <h2
                  id="newyear-wish-title"
                  className="text-xl min-[400px]:text-2xl sm:text-3xl font-extrabold tracking-wide text-white mb-2 font-heading"
                >
                  Happy New Year!
                </h2>

                {/* Academy Signature with Emblem */}
                <div className="flex items-center justify-center gap-2.5 mb-3 sm:mb-4">
                  <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-white p-1 shadow-md border border-amber-200/60 shrink-0">
                    <img
                      src="/logo.png"
                      alt="Vasakal Academy"
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <p className="text-[11px] sm:text-xs font-semibold tracking-[0.14em] text-amber-100/90 uppercase">
                    From <span className="text-white font-bold">Vasakal Academy</span>
                  </p>
                </div>

                {/* Message */}
                <p className="text-xs sm:text-sm text-slate-200/95 leading-relaxed mb-4 sm:mb-5 max-w-md mx-auto">
                  May {year} ignite bold ambitions, reward relentless dedication, and unlock every dream you strive for. Here&apos;s to brighter ranks, deeper knowledge, and unforgettable victories!
                </p>

                {/* Motto */}
                <div className="text-[11px] sm:text-xs text-amber-200/85 italic font-medium mb-5 [@media(max-height:540px)]:mb-3">
                  &ldquo;Turning Aspirants into Achievers&rdquo;
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-center gap-2.5 sm:gap-3">
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    transition={{ duration: 0.25, ease: SOFT_EASE }}
                    onClick={handleClose}
                    className="w-full sm:w-auto px-5 py-2.5 sm:py-3 rounded-xl bg-white/10 hover:bg-white/15 text-white font-medium text-xs sm:text-sm border border-white/20 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Enter Academy
                  </motion.button>

                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.96 }}
                    transition={{ duration: 0.25, ease: SOFT_EASE }}
                    onClick={launchSalvo}
                    className="w-full sm:w-auto px-6 py-2.5 sm:py-3 rounded-xl bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-500 text-slate-950 font-extrabold text-xs sm:text-sm shadow-[0_0_24px_rgba(245,158,11,0.45)] hover:shadow-[0_0_32px_rgba(245,158,11,0.7)] flex items-center justify-center gap-2 transition-shadow cursor-pointer whitespace-nowrap"
                  >
                    <Rocket className="w-4 h-4 shrink-0" />
                    <span>Launch Rockets! {launchCount > 0 ? `(${launchCount})` : ""}</span>
                  </motion.button>
                </div>

                {/* Subtle Footer */}
                <div className="mt-3.5 text-[10px] sm:text-[11px] text-amber-100/70 flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-3">
                  <span className="inline-flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-amber-300 shrink-0" />
                    Midnight 12:00 AM Celebration
                  </span>
                  <span className="hidden sm:inline">•</span>
                  <button
                    type="button"
                    onClick={toggleSound}
                    className="text-amber-200 hover:underline cursor-pointer inline-flex items-center gap-1"
                  >
                    {soundEnabled ? (
                      <>
                        <Volume2 className="w-3 h-3 shrink-0" />
                        Sound On
                      </>
                    ) : (
                      <>
                        <VolumeX className="w-3 h-3 shrink-0" />
                        Sound Off (Tap to enable)
                      </>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3. Minimized Floating New Year Pill (clears MobileBottomCTA, AIBot & PopupNotifications) */}
      <AnimatePresence>
        {minimized && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.88 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.88 }}
            transition={{ duration: 0.4, ease: SOFT_EASE }}
            className="fixed bottom-20 md:bottom-7 left-[max(0.75rem,env(safe-area-inset-left))] md:left-auto md:right-28 z-40 max-w-[calc(100vw-6.25rem)] md:max-w-xs"
          >
            <motion.button
              type="button"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              onClick={handleReopen}
              className="w-full flex items-center gap-2 sm:gap-2.5 px-2.5 py-2 sm:px-4 sm:py-2.5 rounded-full bg-gradient-to-r from-[#170d2e] via-[#0c1226] to-[#2a1d06] text-white border border-amber-300/45 shadow-[0_4px_25px_rgba(245,158,11,0.3)] hover:shadow-[0_4px_32px_rgba(167,139,250,0.45)] cursor-pointer transition-shadow group"
            >
              <span className="relative flex items-center justify-center w-7 h-7 shrink-0 rounded-full bg-amber-400/20 border border-amber-300/45">
                <span className="animate-ping motion-reduce:animate-none absolute inline-flex h-full w-full rounded-full bg-amber-300 opacity-30" />
                <Rocket className="w-3.5 h-3.5 text-amber-300 relative" />
              </span>

              <div className="flex flex-col text-left min-w-0">
                <span className="text-[11px] sm:text-xs font-bold text-amber-200 group-hover:text-white flex items-center gap-1 truncate">
                  <span className="truncate">Happy New Year {year}!</span>
                </span>
                <span className="hidden min-[380px]:block text-[10px] text-slate-300 -mt-0.5 truncate">
                  Vasakal Academy • Launch Rockets
                </span>
              </div>
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
};

/**
 * Main NewYearCelebration component.
 * - Activates immediately throughout January 1st (or with ?newyear=true preview override).
 * - If a visitor is open on December 31st before midnight, schedules a live timer to
 *   launch right at 12:00:00 AM IST!
 */
export const NewYearCelebration = () => {
  const [isActive, setIsActive] = useState(() => isNewYearSeason());
  const [year, setYear] = useState(() => getNewYearNumber());

  useEffect(() => {
    if (isActive) return;

    const msUntilMidnight = getMsUntilNextNewYearMidnight();
    // Only schedule when within 24 hours (New Year's Eve countdown) to stay well within setTimeout 32-bit limit
    if (msUntilMidnight > 0 && msUntilMidnight <= 24 * 60 * 60 * 1000) {
      const midnightTimer = setTimeout(() => {
        setYear(getNewYearNumber());
        setIsActive(true);
      }, msUntilMidnight);

      return () => clearTimeout(midnightTimer);
    }
  }, [isActive]);

  useEffect(() => {
    if (typeof window !== "undefined" && import.meta.env?.DEV) {
      console.info(
        `[Vasakal Academy] New Year Celebration: ${isActive ? `ACTIVE (${year})` : "scheduled for Jan 1 12:00 AM IST (append '?newyear=true' to preview)"}`
      );
    }
  }, [isActive, year]);

  if (!isActive) {
    return null;
  }

  return <NewYearWishOverlay year={year} />;
};
