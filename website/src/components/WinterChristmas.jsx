import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence, MotionConfig } from "framer-motion";
import { X, Snowflake, TreePine, Gift, Sparkles, Volume2, VolumeX, Star } from "lucide-react";
import confetti from "canvas-confetti";
import {
  isWinterSeason,
  isChristmasWishSeason,
  getSnowflakeCount,
  getFlakeBurstCount,
  MAX_BURST_FLAKES
} from "../data/christmasSchedule";

// Silky easing matching site motion language
const SOFT_EASE = [0.22, 1, 0.36, 1];

const prefersReducedMotionNow = () =>
  typeof window !== "undefined" &&
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

// Jingle Bells chorus melody notes: [frequency Hz (0 = rest), duration in beats]
// Key of C Major — crisp, bright sleigh-bell & music-box timbre
const JINGLE_BELLS_MELODY = [
  // "Jin-gle bells, jin-gle bells"
  [659.25, 1], [659.25, 1], [659.25, 2],
  [659.25, 1], [659.25, 1], [659.25, 2],
  // "jin-gle all the way"
  [659.25, 1], [783.99, 1], [523.25, 1.5], [587.33, 0.5], [659.25, 4],
  // "Oh what fun it is to ride"
  [698.46, 1], [698.46, 1], [698.46, 1.5], [698.46, 0.5],
  [698.46, 1], [659.25, 1], [659.25, 1], [659.25, 0.5], [659.25, 0.5],
  // "in a one-horse o-pen sleigh"
  [659.25, 1], [587.33, 1], [587.33, 1], [659.25, 1], [587.33, 2], [783.99, 2],
  // "Jin-gle bells, jin-gle bells"
  [659.25, 1], [659.25, 1], [659.25, 2],
  [659.25, 1], [659.25, 1], [659.25, 2],
  // "jin-gle all the way"
  [659.25, 1], [783.99, 1], [523.25, 1.5], [587.33, 0.5], [659.25, 4],
  // "Oh what fun it is to ride"
  [698.46, 1], [698.46, 1], [698.46, 1.5], [698.46, 0.5],
  [698.46, 1], [659.25, 1], [659.25, 1], [659.25, 0.5], [659.25, 0.5],
  // "in a one-horse o-pen sleigh!"
  [783.99, 1], [783.99, 1], [698.46, 1], [587.33, 1], [523.25, 4]
];

// Soft client-side Web Audio API Jingle Bells synth with sleigh-bell shimmer (zero external audio files)
class ChristmasChimeSynth {
  constructor() {
    this.ctx = null;
    this.isMuted = true;
    this.isPlaying = false;
    this.loopTimer = null;
    this.activeNodes = new Set();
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

  playBellNote(freq, startTime, durationSec) {
    const osc = this.ctx.createOscillator();
    const overtone = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const overtoneGain = this.ctx.createGain();

    // Music-box / glockenspiel bell timbre
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, startTime);

    overtone.type = "triangle";
    overtone.frequency.setValueAtTime(freq * 2, startTime);

    const decay = Math.max(durationSec * 1.15, 0.35);
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(0.075, startTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + decay);

    overtoneGain.gain.setValueAtTime(0.018, startTime);
    overtoneGain.gain.exponentialRampToValueAtTime(0.0001, startTime + decay * 0.5);

    osc.connect(gain);
    overtone.connect(overtoneGain);
    overtoneGain.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(startTime);
    overtone.start(startTime);
    osc.stop(startTime + decay + 0.04);
    overtone.stop(startTime + decay * 0.5 + 0.04);

    this.activeNodes.add(osc);
    this.activeNodes.add(overtone);
    osc.onended = () => {
      this.activeNodes.delete(osc);
      this.activeNodes.delete(overtone);
    };
  }

  playSleighShake(startTime) {
    // Tiny filtered high-frequency noise burst mimicking sleigh bells
    const length = Math.floor(this.ctx.sampleRate * 0.09);
    const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(6200, startTime);
    filter.Q.setValueAtTime(4.5, startTime);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.018, startTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.09);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    noise.start(startTime);
    noise.stop(startTime + 0.1);
    this.activeNodes.add(noise);
    noise.onended = () => {
      this.activeNodes.delete(noise);
    };
  }

  scheduleVerse() {
    if (this.isMuted || !this.ctx || this.ctx.state !== "running") {
      this.isPlaying = false;
      return;
    }

    this.isPlaying = true;
    const beatSec = 0.23; // Cheerful upbeat Jingle Bells tempo (~130 BPM quarter-note feel)
    let cursor = this.ctx.currentTime + 0.04;
    let beatCount = 0;

    JINGLE_BELLS_MELODY.forEach(([freq, beats]) => {
      const dur = beats * beatSec;
      if (freq > 0) {
        this.playBellNote(freq, cursor, dur);
      }
      // Gentle sleigh-bell jingle on every 2nd beat
      if (Math.floor(beatCount) % 2 === 0 && beatCount % 1 === 0) {
        this.playSleighShake(cursor);
      }
      cursor += dur;
      beatCount += beats;
    });

    const verseDurationMs = (cursor - this.ctx.currentTime + 0.7) * 1000;
    this.loopTimer = setTimeout(() => {
      if (!this.isMuted) {
        this.scheduleVerse();
      } else {
        this.isPlaying = false;
      }
    }, verseDurationMs);
  }

  async playChime() {
    if (this.isMuted) return;
    try {
      await this.init();
      if (!this.ctx || this.ctx.state !== "running") return;
      if (this.isPlaying) return;
      this.scheduleVerse();
    } catch {
      // Handle autoplay policies silently
    }
  }

  stop() {
    if (this.loopTimer) {
      clearTimeout(this.loopTimer);
      this.loopTimer = null;
    }
    this.activeNodes.forEach((node) => {
      try {
        node.stop();
      } catch {
        // Already stopped
      }
    });
    this.activeNodes.clear();
    this.isPlaying = false;
  }

  dispose() {
    this.stop();
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}

// Draw a delicate 6-branch crystalline snowflake
const drawCrystalSnowflake = (ctx, x, y, radius, rotation, color, alpha) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(0.8, radius * 0.16);
  ctx.lineCap = "round";

  for (let i = 0; i < 6; i++) {
    ctx.rotate(Math.PI / 3);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -radius);
    ctx.moveTo(0, -radius * 0.55);
    ctx.lineTo(-radius * 0.28, -radius * 0.8);
    ctx.moveTo(0, -radius * 0.55);
    ctx.lineTo(radius * 0.28, -radius * 0.8);
    ctx.stroke();
  }

  ctx.restore();
};

const createFlake = (width, height, startAbove = false, isBurst = false) => {
  const depth = Math.random(); // 0 = far, 1 = close
  const isCompact = width < 480;
  const isCrystal = !isBurst && depth > 0.84 && Math.random() > 0.45;
  const baseRadius = isCrystal
    ? 4.0 + Math.random() * 2.8
    : 1.1 + depth * 2.9;
  const radius = isCompact ? baseRadius * 0.85 : baseRadius;

  return {
    x: Math.random() * width,
    y: startAbove ? -12 - Math.random() * 80 : Math.random() * height,
    radius,
    speedY: isBurst ? 1.8 + Math.random() * 2.2 : 0.45 + depth * 1.15,
    windOffset: Math.random() * Math.PI * 2,
    windSpeed: 0.008 + Math.random() * 0.014,
    swayAmplitude: (isCompact ? 0.22 : 0.3) + depth * (isCompact ? 0.55 : 0.85),
    opacity: isBurst ? 0.65 + Math.random() * 0.3 : 0.28 + depth * 0.52,
    rotation: Math.random() * Math.PI * 2,
    rotationSpeed: (Math.random() - 0.5) * 0.018,
    isCrystal,
    isBurst
  };
};

/**
 * Full-screen gentle snowfall canvas visible smoothly in both light & dark themes,
 * frame-rate independent (60Hz–144Hz+), capped burst count, and responsive to resize/orientation.
 */
const SnowfallCanvas = ({ burstTrigger }) => {
  const canvasRef = useRef(null);
  const flakesRef = useRef([]);
  const rafRef = useRef(null);
  const isDarkRef = useRef(false);

  // Add a soft flurry of extra snowflakes whenever burstTrigger increments (capped to avoid lag)
  useEffect(() => {
    if (burstTrigger === 0 || !canvasRef.current || prefersReducedMotionNow()) return;
    const width = window.visualViewport?.width || window.innerWidth;
    const height = window.visualViewport?.height || window.innerHeight;
    const currentBurstCount = flakesRef.current.reduce((acc, f) => acc + (f.isBurst ? 1 : 0), 0);
    const availableSlots = Math.max(0, MAX_BURST_FLAKES - currentBurstCount);
    const toAdd = Math.min(getFlakeBurstCount(width), availableSlots);
    for (let i = 0; i < toAdd; i++) {
      flakesRef.current.push(createFlake(width, height, true, true));
    }
  }, [burstTrigger]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion = prefersReducedMotionNow();

    const updateThemeFlag = () => {
      isDarkRef.current = document.documentElement.classList.contains("dark");
    };
    updateThemeFlag();

    const themeObserver = new MutationObserver(updateThemeFlag);
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"]
    });

    const getViewportSize = () => ({
      w: Math.max(1, window.visualViewport?.width || window.innerWidth),
      h: Math.max(1, window.visualViewport?.height || window.innerHeight)
    });

    let { w: width, h: height } = getViewportSize();

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const next = getViewportSize();
      width = next.w;
      height = next.h;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetCount = getSnowflakeCount(width, prefersReducedMotion);

      const regularFlakes = flakesRef.current.filter((f) => !f.isBurst);
      const burstFlakes = flakesRef.current.filter((f) => f.isBurst);

      // Re-clamp existing flake positions inside the new viewport on orientation/resize changes
      regularFlakes.forEach((f) => {
        if (f.x > width) f.x = Math.random() * width;
        if (f.y > height) f.y = Math.random() * height;
      });

      while (regularFlakes.length < targetCount) {
        regularFlakes.push(createFlake(width, height, false, false));
      }
      if (regularFlakes.length > targetCount) {
        regularFlakes.length = targetCount;
      }
      flakesRef.current = [...regularFlakes, ...burstFlakes];
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("orientationchange", resize);
    window.visualViewport?.addEventListener("resize", resize);

    let time = 0;
    let lastTimestamp = null;

    const handleVisibilityChange = () => {
      if (!document.hidden) {
        lastTimestamp = null;
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    const render = (timestamp) => {
      rafRef.current = requestAnimationFrame(render);

      if (document.hidden) {
        lastTimestamp = null;
        return;
      }

      // Normalize movement to 60fps baseline so 90/120/144Hz monitors don't fall too fast
      const deltaFactor = lastTimestamp === null
        ? 1
        : Math.min(Math.max((timestamp - lastTimestamp) / 16.667, 0.25), 3);
      lastTimestamp = timestamp;

      ctx.clearRect(0, 0, width, height);
      time += deltaFactor;

      const isDark = isDarkRef.current;

      for (let i = flakesRef.current.length - 1; i >= 0; i--) {
        const f = flakesRef.current[i];

        if (!prefersReducedMotion) {
          f.y += f.speedY * deltaFactor;
          f.x += Math.sin(time * f.windSpeed + f.windOffset) * f.swayAmplitude * deltaFactor;
          f.rotation += f.rotationSpeed * deltaFactor;
        }

        // Handle wrap-around or burst fade-out
        if (f.y > height + 18) {
          if (f.isBurst) {
            flakesRef.current.splice(i, 1);
            continue;
          }
          f.y = -12;
          f.x = Math.random() * width;
        }
        if (f.x > width + 18) f.x = -12;
        if (f.x < -18) f.x = width + 12;

        // Slightly softer frosty blue on light mode so snow stays visible against white backgrounds
        const alpha = isDark ? f.opacity : f.opacity * 0.78;
        const flakeColor = isDark
          ? "rgba(255, 255, 255, 1)"
          : "rgba(125, 179, 240, 1)";

        if (f.isCrystal) {
          drawCrystalSnowflake(ctx, f.x, f.y, f.radius, f.rotation, flakeColor, alpha * 0.9);
        } else {
          ctx.save();
          ctx.globalAlpha = alpha;
          const gradient = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.radius * 1.4);
          if (isDark) {
            gradient.addColorStop(0, "rgba(255, 255, 255, 0.95)");
            gradient.addColorStop(0.55, "rgba(224, 242, 254, 0.65)");
            gradient.addColorStop(1, "rgba(224, 242, 254, 0)");
          } else {
            gradient.addColorStop(0, "rgba(255, 255, 255, 0.95)");
            gradient.addColorStop(0.45, "rgba(147, 197, 253, 0.85)");
            gradient.addColorStop(1, "rgba(147, 197, 253, 0)");
          }
          ctx.fillStyle = gradient;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.radius * 1.4, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
    };

    rafRef.current = requestAnimationFrame(render);

    return () => {
      themeObserver.disconnect();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("resize", resize);
      window.removeEventListener("orientationchange", resize);
      window.visualViewport?.removeEventListener("resize", resize);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-20 pointer-events-none w-full h-full"
    />
  );
};

/**
 * Christmas greeting modal & floating pill — strictly active from Dec 23 to Dec 25.
 * Responsive across compact phones (320px+), landscape phones, tablets, desktops, and ultrawide screens.
 */
const ChristmasWishOverlay = ({ onSnowBurst }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [celebrateCount, setCelebrateCount] = useState(0);
  const chimeRef = useRef(null);

  useEffect(() => {
    chimeRef.current = new ChristmasChimeSynth();
    return () => {
      chimeRef.current?.dispose();
      confetti.reset();
    };
  }, []);

  // Compute next state outside React updater so StrictMode never double-plays audio
  const toggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    if (chimeRef.current) {
      chimeRef.current.isMuted = !next;
      if (next) {
        chimeRef.current.playChime();
      } else {
        chimeRef.current.stop();
      }
    }
  };

  const fireConfetti = useCallback((options) => {
    if (prefersReducedMotionNow()) return;
    confetti(options);
  }, []);

  const triggerSnowCelebration = useCallback(() => {
    setCelebrateCount((c) => c + 1);
    onSnowBurst();

    if (chimeRef.current && soundEnabled) {
      chimeRef.current.playChime();
    }

    const isCompact = window.innerWidth < 640;
    fireConfetti({
      particleCount: isCompact ? 45 : 70,
      spread: isCompact ? 75 : 95,
      origin: { y: 0.58, x: 0.5 },
      colors: ["#DC2626", "#16A34A", "#FBBF24", "#FFFFFF", "#93C5FD"],
      ticks: 190,
      scalar: isCompact ? 0.9 : 1.05
    });
  }, [onSnowBurst, soundEnabled, fireConfetti]);

  // Open wish gently right after landing page loads
  useEffect(() => {
    const openTimer = setTimeout(() => {
      setIsOpen(true);
      onSnowBurst();

      const isCompact = window.innerWidth < 640;
      const sideCount = isCompact ? 28 : 45;
      fireConfetti({
        particleCount: sideCount,
        angle: 60,
        spread: isCompact ? 55 : 65,
        origin: { x: 0.06, y: 0.78 },
        colors: ["#DC2626", "#16A34A", "#FBBF24", "#FFFFFF"]
      });
      fireConfetti({
        particleCount: sideCount,
        angle: 120,
        spread: isCompact ? 55 : 65,
        origin: { x: 0.94, y: 0.78 },
        colors: ["#DC2626", "#16A34A", "#FBBF24", "#FFFFFF"]
      });
    }, 550);

    return () => clearTimeout(openTimer);
  }, [onSnowBurst, fireConfetti]);

  const handleClose = useCallback(() => {
    chimeRef.current?.stop();
    setIsOpen(false);
    setMinimized(true);
  }, []);

  const handleReopen = () => {
    setMinimized(false);
    setIsOpen(true);
    onSnowBurst();
  };

  // Close with Escape key & lock body scroll while modal is open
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
    <>
      {/* 1. Christmas Greeting Modal */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="christmas-wish-backdrop"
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
            className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto overscroll-contain bg-black/60 backdrop-blur-sm"
          >
            {/* Outer rounded shell clips ambient glows cleanly so zero ghost scrollbars appear */}
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="christmas-wish-title"
              initial={{ scale: 0.88, opacity: 0, y: 24 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 18 }}
              transition={{ duration: 0.48, ease: SOFT_EASE }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-[min(94vw,32rem)] md:max-w-lg lg:max-w-xl my-auto overflow-hidden rounded-2xl sm:rounded-3xl text-center text-white border border-amber-300/45 shadow-[0_0_65px_rgba(245,158,11,0.32),0_0_40px_rgba(220,38,38,0.28)]"
              style={{
                background: "linear-gradient(145deg, #6b0f1a 0%, #9b1b30 34%, #3d0c11 66%, #0b3b2e 100%)"
              }}
            >
              {/* Warm Festive Ambient Glows clipped strictly inside modal frame */}
              <div aria-hidden="true" className="absolute inset-0 overflow-hidden rounded-[inherit] pointer-events-none">
                <div className="absolute -top-16 -left-16 w-44 sm:w-52 h-44 sm:h-52 bg-amber-400/25 rounded-full blur-3xl" />
                <div className="absolute -bottom-16 -right-16 w-48 sm:w-56 h-48 sm:h-56 bg-emerald-400/25 rounded-full blur-3xl" />
                <div className="absolute top-10 right-12 w-28 sm:w-36 h-28 sm:h-36 bg-red-400/25 rounded-full blur-2xl" />
              </div>

              {/* Top Controls pinned above scrollable content */}
              <div className="absolute top-2.5 right-2.5 sm:top-4 sm:right-4 flex items-center gap-1.5 sm:gap-2 z-20">
                <button
                  type="button"
                  onClick={toggleSound}
                  title={soundEnabled ? "Mute Jingle Bells" : "Play Jingle Bells"}
                  className="p-1.5 sm:p-2 rounded-full bg-white/15 hover:bg-white/25 text-amber-100 transition-colors duration-300 cursor-pointer"
                  aria-label="Toggle Jingle Bells music"
                >
                  {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-white/70" />}
                </button>
                <button
                  type="button"
                  onClick={handleClose}
                  className="p-1.5 sm:p-2 rounded-full bg-white/15 hover:bg-white/25 text-white/85 hover:text-white transition-colors duration-300 cursor-pointer"
                  aria-label="Close Christmas Greeting"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Inner scrollable container fits short screens & landscape phones cleanly */}
              <div className="relative z-10 max-h-[calc(100dvh-1.5rem)] sm:max-h-[calc(100dvh-2.5rem)] overflow-y-auto overscroll-contain p-4 pt-12 sm:p-7 sm:pt-8 md:p-8 [@media(max-height:540px)]:p-4 [@media(max-height:540px)]:pt-10">
                {/* Season Badge */}
                <div className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-full bg-amber-400/15 border border-amber-300/45 text-amber-100 text-[10px] sm:text-xs font-semibold tracking-wider uppercase mb-3 sm:mb-5 [@media(max-height:540px)]:mb-2.5 shadow-sm max-w-full">
                  <Snowflake className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-200 shrink-0 animate-spin motion-reduce:animate-none" style={{ animationDuration: "10s" }} />
                  <span className="truncate">Season&apos;s Greetings</span>
                  <Snowflake className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-200 shrink-0 animate-spin motion-reduce:animate-none" style={{ animationDuration: "10s", animationDirection: "reverse" }} />
                </div>

                {/* Festive Icon Trio + Academy Logo */}
                <div className="flex items-center justify-center gap-3 sm:gap-5 mb-3 sm:mb-4 [@media(max-height:540px)]:mb-2.5 pt-2.5 sm:pt-3">
                  <motion.div
                    animate={{ y: [0, -5, 0], rotate: [-4, 4, -4] }}
                    transition={{ repeat: Infinity, duration: 3.4, ease: "easeInOut" }}
                    className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl bg-emerald-500/20 border border-emerald-300/40 flex items-center justify-center shadow-[0_0_18px_rgba(16,185,129,0.28)] shrink-0"
                  >
                    <TreePine className="w-5 h-5 sm:w-6 sm:h-6 text-emerald-300" />
                  </motion.div>

                  <div className="relative w-14 h-14 sm:w-16 sm:h-16 md:w-20 md:h-20 rounded-xl sm:rounded-2xl bg-white p-1.5 sm:p-2 shadow-[0_0_28px_rgba(186,230,253,0.45)] border border-sky-200 flex items-center justify-center shrink-0">
                    <Star className="absolute -top-3 left-1/2 -translate-x-1/2 w-4 h-4 sm:w-5 sm:h-5 text-amber-300 fill-amber-300 drop-shadow-[0_0_10px_rgba(251,191,36,0.75)]" />
                    <img
                      src="/santa_image.svg"
                      alt="Vasakal Academy"
                      className="w-full h-full object-fill"
                    />
                  </div>

                  <motion.div
                    animate={{ y: [0, -5, 0], rotate: [4, -4, 4] }}
                    transition={{ repeat: Infinity, duration: 3.2, ease: "easeInOut", delay: 0.4 }}
                    className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl bg-rose-500/20 border border-rose-300/40 flex items-center justify-center shadow-[0_0_18px_rgba(244,63,94,0.28)] shrink-0"
                  >
                    <Gift className="w-5 h-5 sm:w-6 sm:h-6 text-rose-300" />
                  </motion.div>
                </div>

                {/* Heading */}
                <h2
                  id="christmas-wish-title"
                  className="text-2xl min-[400px]:text-3xl sm:text-4xl lg:text-[2.6rem] font-extrabold tracking-wide leading-tight mb-1 sm:mb-1.5 font-heading"
                >
                  <span className="bg-gradient-to-r from-amber-200 via-yellow-50 to-emerald-200 bg-clip-text text-transparent drop-shadow-[0_2px_14px_rgba(251,191,36,0.35)]">
                    Merry Christmas!
                  </span>
                </h2>

                {/* Academy Signature */}
                <p className="text-[11px] sm:text-sm font-semibold tracking-wide text-amber-100/95 mb-2.5 sm:mb-4 [@media(max-height:540px)]:mb-2 uppercase">
                  Warm Winter Wishes From{" "}
                  <span className="text-white font-bold underline decoration-amber-400 underline-offset-4">
                    VASAKAL ACADEMY
                  </span>
                </p>

                {/* Blessing Copy */}
                <p className="text-xs sm:text-sm text-slate-200 leading-relaxed mb-3.5 sm:mb-5 [@media(max-height:540px)]:mb-3 max-w-md mx-auto">
                  May this joyous winter season fill your home with peace, warmth, and happiness, and inspire every student to shine brightly in their academic journey ahead.
                </p>

                {/* Tagline */}
                <div className="text-[11px] sm:text-xs text-amber-200/90 italic font-medium mb-4 sm:mb-6 [@media(max-height:540px)]:mb-3">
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
                    Explore Academy
                  </motion.button>

                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.96 }}
                    transition={{ duration: 0.25, ease: SOFT_EASE }}
                    onClick={triggerSnowCelebration}
                    className="w-full sm:w-auto px-6 py-2.5 sm:py-3 rounded-xl bg-gradient-to-r from-rose-500 via-red-500 to-emerald-600 text-white font-bold text-xs sm:text-sm shadow-[0_0_22px_rgba(244,63,94,0.4)] hover:shadow-[0_0_30px_rgba(16,185,129,0.5)] flex items-center justify-center gap-2 transition-shadow cursor-pointer whitespace-nowrap"
                  >
                    <Sparkles className="w-4 h-4 shrink-0" />
                    <span>Let&apos;s Celebrate! {celebrateCount > 0 ? `(${celebrateCount})` : ""}</span>
                  </motion.button>
                </div>

                {/* Subtle Footer Hint */}
                <div className="mt-3 sm:mt-4 text-[10px] sm:text-[11px] text-amber-100/80 flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-3">
                  <span className="inline-flex items-center gap-1">
                    <Snowflake className="w-3 h-3 text-amber-200 shrink-0" />
                    23 – 25 December Special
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
                        Jingle Bells On
                      </>
                    ) : (
                      <>
                        <VolumeX className="w-3 h-3 shrink-0" />
                        Jingle Bells Off (Tap to play)
                      </>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. Minimized Floating Christmas Greeting Pill:
          - Mobile (< md): bottom-left clearing MobileBottomCTA & AIBot
          - Desktop (>= md): bottom-right beside AIBot clearing PopupNotifications toast on bottom-left */}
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
              className="w-full flex items-center gap-2 sm:gap-2.5 px-2.5 py-2 sm:px-4 sm:py-2.5 rounded-full bg-gradient-to-r from-[#7f1d1d] via-[#991b1b] to-[#0f3d2e] text-white border border-amber-300/50 shadow-[0_4px_25px_rgba(245,158,11,0.35)] hover:shadow-[0_4px_32px_rgba(220,38,38,0.5)] cursor-pointer transition-shadow group"
            >
              <span className="relative flex items-center justify-center w-7 h-7 shrink-0 rounded-full bg-amber-400/20 border border-amber-300/45">
                <span className="animate-ping motion-reduce:animate-none absolute inline-flex h-full w-full rounded-full bg-amber-300 opacity-30" />
                <TreePine className="w-4 h-4 text-emerald-300 relative" />
              </span>

              <div className="flex flex-col text-left min-w-0">
                <span className="text-[11px] sm:text-xs font-bold text-white group-hover:text-amber-200 flex items-center gap-1 truncate">
                  <span className="truncate">Merry Christmas!</span>
                  <Snowflake className="w-3 h-3 text-amber-200 shrink-0" />
                </span>
                <span className="hidden min-[380px]:block text-[10px] text-amber-100/85 -mt-0.5 truncate">
                  Vasakal Academy • Tap to celebrate
                </span>
              </div>
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

/**
 * Main Winter & Christmas component:
 * - Snowfall effect runs throughout winter season (Dec 1 – Jan 31, or via ?snow=true / ?winter=true).
 * - Christmas Wish modal & pill are strictly limited to Dec 23 – Dec 25 (or via ?christmas=true).
 */
export const WinterChristmas = () => {
  const [showSnow] = useState(() => isWinterSeason());
  const [showChristmasWish] = useState(() => isChristmasWishSeason());
  const [burstTrigger, setBurstTrigger] = useState(0);

  const handleSnowBurst = useCallback(() => {
    setBurstTrigger((prev) => prev + 1);
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined" && import.meta.env?.DEV) {
      console.info(
        `[Vasakal Academy] Winter Snowfall: ${showSnow ? "ACTIVE" : "inactive"} | Christmas Wish (Dec 23–25): ${showChristmasWish ? "ACTIVE" : "scheduled for Dec 23–25 (append '?christmas=true' to preview)"}`
      );
    }
  }, [showSnow, showChristmasWish]);

  if (!showSnow && !showChristmasWish) {
    return null;
  }

  return (
    <MotionConfig reducedMotion="user">
      {showSnow && <SnowfallCanvas burstTrigger={burstTrigger} />}
      {showChristmasWish && <ChristmasWishOverlay onSnowBurst={handleSnowBurst} />}
    </MotionConfig>
  );
};
