import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";

// ── Floating hearts background ──────────────────────────────────────────────

const HEART_COUNT = 18;

interface HeartConfig {
  id: number;
  left: string;
  size: number;
  duration: number;
  delay: number;
  swayDuration: number;
  swayDelay: number;
  emoji: string;
}

const heartEmojis = ["🌸", "💗", "💕", "🌷", "💝", "💖", "🌺", "🫶"];
const purpleEmojis = ["💜", "🪻", "✨", "🌸", "💫", "🤍"];
const allEmojis = [...heartEmojis, ...purpleEmojis];

function createHearts(): HeartConfig[] {
  return Array.from({ length: HEART_COUNT }, (_, i) => ({
    id: i,
    left: `${(i / HEART_COUNT) * 100 + Math.random() * (100 / HEART_COUNT)}%`,
    size: 18 + Math.floor(Math.random() * 26),
    duration: 8 + Math.random() * 10,
    delay: Math.random() * 12,
    swayDuration: 3 + Math.random() * 3,
    swayDelay: Math.random() * 3,
    emoji: allEmojis[i % allEmojis.length],
  }));
}

function FloatingHearts() {
  const [hearts] = useState<HeartConfig[]>(createHearts);

  return (
    <>
      {hearts.map((h) => (
        <span
          key={h.id}
          className="floating-heart"
          style={{
            left: h.left,
            fontSize: h.size,
            animationDuration: `${h.duration}s, ${h.swayDuration}s`,
            animationDelay: `${h.delay}s, ${h.swayDelay}s`,
          }}
          aria-hidden="true"
        >
          {h.emoji}
        </span>
      ))}
    </>
  );
}

// ── Burst hearts on "Yes" click ──────────────────────────────────────────────

interface BurstHeart {
  id: number;
  tx: string;
  ty: string;
  tr: string;
  emoji: string;
}

function BurstHearts({ trigger }: { trigger: boolean }) {
  const [bursts, setBursts] = useState<BurstHeart[]>([]);

  useEffect(() => {
    if (!trigger) return;
    const items: BurstHeart[] = Array.from({ length: 24 }, (_, i) => ({
      id: i,
      tx: `${(Math.random() - 0.5) * 300}px`,
      ty: `${(Math.random() - 0.5) * 300}px`,
      tr: `${(Math.random() - 0.5) * 360}deg`,
      emoji: allEmojis[i % allEmojis.length],
    }));
    setBursts(items);
  }, [trigger]);

  if (!trigger || bursts.length === 0) return null;

  return (
    <div
      className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center"
      aria-hidden="true"
    >
      {bursts.map((b) => (
        <span
          key={b.id}
          className="absolute text-2xl"
          style={
            {
              "--tx": b.tx,
              "--ty": b.ty,
              "--tr": b.tr,
              animation: `burst-heart 1s ease-out ${Math.random() * 0.4}s forwards`,
            } as React.CSSProperties
          }
        >
          {b.emoji}
        </span>
      ))}
    </div>
  );
}

// ── Confetti animation ───────────────────────────────────────────────────────

interface ConfettiParticle {
  id: number;
  x: number;
  size: number;
  color: string;
  shape: "circle" | "heart" | "rect";
  duration: number;
  delay: number;
  swayDir: number;
  rotation: number;
}

const confettiColors = [
  "oklch(0.65 0.22 355)",
  "oklch(0.55 0.20 300)",
  "oklch(0.72 0.18 290)",
  "oklch(0.78 0.16 20)",
  "oklch(0.60 0.24 340)",
  "oklch(0.70 0.20 310)",
  "oklch(0.85 0.14 60)",
  "oklch(0.68 0.22 355)",
];

function Confetti({ active }: { active: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number | null>(null);
  const startTimeRef = useRef<number | null>(null);
  const particlesRef = useRef<ConfettiParticle[]>([]);

  useEffect(() => {
    if (!active) return;

    // Create particles
    particlesRef.current = Array.from({ length: 120 }, (_, i) => ({
      id: i,
      x: Math.random() * 100, // percentage of width
      size: 6 + Math.random() * 10,
      color: confettiColors[Math.floor(Math.random() * confettiColors.length)],
      shape: (["circle", "heart", "rect"] as const)[
        Math.floor(Math.random() * 3)
      ],
      duration: 2500 + Math.random() * 1500,
      delay: Math.random() * 1200,
      swayDir: Math.random() > 0.5 ? 1 : -1,
      rotation: Math.random() * 360,
    }));

    const canvas = canvasRef.current;
    if (!canvas) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    const TOTAL_DURATION = 4000;

    const drawHeart = (
      ctx: CanvasRenderingContext2D,
      x: number,
      y: number,
      size: number,
    ) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(size / 12, size / 12);
      ctx.beginPath();
      ctx.moveTo(0, -3);
      ctx.bezierCurveTo(-6, -8, -12, -3, -6, 3);
      ctx.bezierCurveTo(-3, 7, 0, 9, 0, 9);
      ctx.bezierCurveTo(0, 9, 3, 7, 6, 3);
      ctx.bezierCurveTo(12, -3, 6, -8, 0, -3);
      ctx.fill();
      ctx.restore();
    };

    const animate = (timestamp: number) => {
      if (!startTimeRef.current) startTimeRef.current = timestamp;
      const elapsed = timestamp - startTimeRef.current;

      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const globalFade =
        elapsed > TOTAL_DURATION - 800
          ? 1 - (elapsed - (TOTAL_DURATION - 800)) / 800
          : 1;

      if (globalFade <= 0) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        return;
      }

      for (const p of particlesRef.current) {
        const particleStart = p.delay;
        if (elapsed < particleStart) continue;

        const particleElapsed = elapsed - particleStart;
        const progress = Math.min(1, particleElapsed / p.duration);
        const eased = progress;

        const x =
          (p.x / 100) * canvas.width +
          p.swayDir * Math.sin(progress * Math.PI * 4) * 40;
        const y = -40 + eased * (canvas.height + 80);
        const alpha = progress > 0.8 ? (1 - progress) / 0.2 : 1;
        const rot = (p.rotation + progress * 360 * p.swayDir) * (Math.PI / 180);

        ctx.save();
        ctx.globalAlpha = alpha * globalFade;
        ctx.fillStyle = p.color;
        ctx.translate(x, y);
        ctx.rotate(rot);

        if (p.shape === "circle") {
          ctx.beginPath();
          ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.shape === "heart") {
          ctx.translate(-x, -y);
          drawHeart(ctx, x, y, p.size);
        } else {
          ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.6);
        }

        ctx.restore();
      }

      if (elapsed < TOTAL_DURATION) {
        rafRef.current = requestAnimationFrame(animate);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    };

    rafRef.current = requestAnimationFrame(animate);

    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      window.removeEventListener("resize", resize);
    };
  }, [active]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-[60]"
    />
  );
}

// ── No button – flees from cursor ────────────────────────────────────────────

const FLEE_RADIUS = 130;
const CLAMP_PADDING = 20;

function useFleeButton() {
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const [attempts, setAttempts] = useState(0);
  const btnRef = useRef<HTMLButtonElement>(null);

  const flee = useCallback((cursorX: number, cursorY: number) => {
    const btn = btnRef.current;
    if (!btn) return;

    const rect = btn.getBoundingClientRect();
    const btnCX = rect.left + rect.width / 2;
    const btnCY = rect.top + rect.height / 2;

    const dx = btnCX - cursorX;
    const dy = btnCY - cursorY;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist < FLEE_RADIUS) {
      const angle = Math.atan2(dy, dx);
      const pushStrength = FLEE_RADIUS - dist + 60;
      const newX = rect.left + Math.cos(angle) * pushStrength;
      const newY = rect.top + Math.sin(angle) * pushStrength;

      const vw = window.innerWidth;
      const vh = window.innerHeight;

      const clampedX = Math.max(
        CLAMP_PADDING,
        Math.min(vw - rect.width - CLAMP_PADDING, newX),
      );
      const clampedY = Math.max(
        CLAMP_PADDING,
        Math.min(vh - rect.height - CLAMP_PADDING, newY),
      );

      setPos({ x: clampedX, y: clampedY });
      setAttempts((prev) => prev + 1);
    }
  }, []);

  const handleMouseMove = useCallback(
    (e: MouseEvent) => flee(e.clientX, e.clientY),
    [flee],
  );

  const handleTouchMove = useCallback(
    (e: TouchEvent) => {
      const t = e.touches[0];
      if (t) flee(t.clientX, t.clientY);
    },
    [flee],
  );

  useEffect(() => {
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("touchmove", handleTouchMove, { passive: true });
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("touchmove", handleTouchMove);
    };
  }, [handleMouseMove, handleTouchMove]);

  return { pos, attempts, btnRef };
}

// ── Main screen ─────────────────────────────────────────────────────────────

function ProposalScreen({ onYes }: { onYes: () => void }) {
  const { pos, attempts, btnRef } = useFleeButton();

  const noOpacity = Math.max(0.15, 1 - attempts * 0.12);
  const noScale = Math.max(0.7, 1 - attempts * 0.05);

  return (
    <div className="relative flex min-h-screen items-center justify-center px-4 py-12">
      <FloatingHearts />

      {/* Main card */}
      <div
        className="main-card relative z-10 mx-auto w-full max-w-lg rounded-3xl border border-primary/20 bg-card/90 px-8 py-12 text-center shadow-2xl backdrop-blur-sm"
        style={{
          boxShadow:
            "0 25px 60px oklch(0.52 0.22 355 / 0.18), 0 8px 24px oklch(0.55 0.20 300 / 0.12)",
        }}
      >
        {/* Decorative top element */}
        <div className="mb-6 flex items-center justify-center gap-3">
          <span className="text-4xl heartbeat" aria-hidden="true">
            🎂
          </span>
        </div>

        {/* Birthday heading */}
        <h1
          className="shimmer-heading mb-6 font-display text-4xl font-bold leading-tight tracking-wide sm:text-5xl"
          style={{
            fontFamily: '"Fraunces", "Playfair Display", Georgia, serif',
          }}
        >
          Happy Birthday Afreen 🎂❤️
        </h1>

        {/* Decorative divider */}
        <div
          className="mb-6 flex items-center justify-center gap-3"
          aria-hidden="true"
        >
          <span className="h-px flex-1 bg-gradient-to-r from-transparent via-primary/40 to-transparent" />
          <span className="text-2xl">🌸</span>
          <span className="h-px flex-1 bg-gradient-to-r from-transparent via-primary/40 to-transparent" />
        </div>

        {/* Emotional caption */}
        <p
          className="mb-6 font-body text-lg italic leading-relaxed text-foreground/75 sm:text-xl"
          style={{ fontFamily: '"Crimson Pro", Georgia, serif' }}
        >
          "I pray to God and hope that on your next birthday, you would be with
          me… if Allah does any miracle 🤲✨"
        </p>

        {/* Playful question */}
        <p
          className="mb-8 font-display text-xl font-semibold leading-snug sm:text-2xl"
          style={{
            fontFamily: '"Playfair Display", Georgia, serif',
            color: "oklch(0.40 0.20 330)",
          }}
        >
          Will we both look good together? 😌❤️
        </p>

        {/* Buttons */}
        <div className="flex items-center justify-center gap-6">
          {/* YES button */}
          <button
            type="button"
            onClick={onYes}
            className="yes-btn relative z-10 rounded-full px-10 py-4 text-lg font-bold text-white transition-transform hover:scale-105 active:scale-95"
            style={{
              fontFamily: '"Playfair Display", Georgia, serif',
              fontSize: "1.2rem",
              background:
                "linear-gradient(135deg, oklch(0.56 0.23 355), oklch(0.50 0.22 300))",
              minWidth: "140px",
              minHeight: "56px",
            }}
            aria-label="Yes!"
          >
            Yes ❤️
          </button>

          {/* NO button – fixed-position when fleeing */}
          <button
            type="button"
            ref={btnRef}
            className="rounded-full border border-primary/30 px-8 py-4 text-base font-medium transition-[left,top] duration-300"
            style={
              pos
                ? {
                    position: "fixed",
                    left: pos.x,
                    top: pos.y,
                    opacity: noOpacity,
                    transform: `scale(${noScale})`,
                    zIndex: 40,
                    background: "oklch(0.94 0.03 300)",
                    color: `oklch(${0.55 - attempts * 0.03} 0.06 300)`,
                    minWidth: "120px",
                    minHeight: "52px",
                    fontFamily: '"Crimson Pro", Georgia, serif',
                  }
                : {
                    background: "oklch(0.94 0.03 300)",
                    color: "oklch(0.55 0.06 300)",
                    minWidth: "120px",
                    minHeight: "52px",
                    fontFamily: '"Crimson Pro", Georgia, serif',
                  }
            }
            aria-label="No (try to click it!)"
          >
            No 😏
          </button>
        </div>

        {/* Hint text */}
        {attempts > 0 && (
          <p
            className="mt-6 text-sm italic text-primary/60"
            style={{ fontFamily: '"Crimson Pro", Georgia, serif' }}
            aria-live="polite"
          >
            {attempts === 1
              ? "Hmm, the button seems shy... 😏"
              : attempts < 4
                ? "It keeps running away! 🙈"
                : attempts < 8
                  ? "Give up and say Yes! 💕"
                  : "There's only one right answer… 😉"}
          </p>
        )}
      </div>
    </div>
  );
}

// ── Celebration screen ───────────────────────────────────────────────────────

function CelebrationScreen() {
  const [burst] = useState(true);
  const [confettiActive] = useState(true);

  return (
    <div
      className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 py-12"
      style={{
        background:
          "radial-gradient(ellipse at 30% 20%, oklch(0.88 0.08 355), oklch(0.94 0.04 310) 50%), radial-gradient(ellipse at 70% 80%, oklch(0.85 0.09 295), transparent 60%)",
      }}
    >
      <FloatingHearts />
      <BurstHearts trigger={burst} />
      <Confetti active={confettiActive} />

      <div className="celebration-content relative z-10 mx-auto w-full max-w-lg text-center">
        {/* Big emoji */}
        <div className="mb-4 text-6xl heartbeat" aria-hidden="true">
          💍
        </div>

        {/* Good choice heading */}
        <h1
          className="mb-6 font-display text-5xl font-black sm:text-6xl"
          style={{
            fontFamily: '"Fraunces", "Playfair Display", Georgia, serif',
            color: "oklch(0.38 0.22 330)",
          }}
        >
          Good Choice ❤️😎
        </h1>

        {/* Meme image */}
        <div
          className="mx-auto mb-8 overflow-hidden rounded-3xl border-4 border-primary/30 shadow-2xl"
          style={{
            maxWidth: "420px",
            boxShadow:
              "0 20px 50px oklch(0.52 0.22 355 / 0.3), 0 8px 20px oklch(0.50 0.20 295 / 0.2)",
          }}
        >
          <img
            src="/assets/generated/good-choice-meme.dim_500x400.png"
            alt="Good choice meme"
            className="w-full"
            loading="eager"
          />
        </div>

        {/* Warm message */}
        <div
          className="mx-auto max-w-sm rounded-2xl border border-primary/20 bg-card/80 px-6 py-6 backdrop-blur-sm"
          style={{
            boxShadow:
              "0 8px 30px oklch(0.52 0.22 355 / 0.15), 0 4px 12px oklch(0.50 0.20 295 / 0.10)",
          }}
        >
          <p
            className="font-display text-xl font-semibold italic leading-relaxed"
            style={{
              fontFamily: '"Playfair Display", Georgia, serif',
              color: "oklch(0.38 0.20 330)",
            }}
          >
            May Allah make your every wish come true, Afreen ❤️
          </p>
          <p
            className="mt-3 font-body text-lg"
            style={{
              fontFamily: '"Crimson Pro", Georgia, serif',
              color: "oklch(0.45 0.16 310)",
            }}
          >
            Wishing you a beautiful birthday and a future full of joy 🤲✨
          </p>
        </div>

        {/* Hearts row */}
        <div
          className="mt-8 flex justify-center gap-4 text-3xl"
          aria-hidden="true"
        >
          {(
            [
              { emoji: "💗", delay: 0 },
              { emoji: "💜", delay: 0.2 },
              { emoji: "💕", delay: 0.4 },
              { emoji: "🪻", delay: 0.6 },
              { emoji: "💖", delay: 0.8 },
            ] as const
          ).map(({ emoji, delay }) => (
            <span
              key={`${emoji}-${delay}`}
              style={{
                animation: `heartbeat 1.5s ease-in-out ${delay}s infinite`,
              }}
            >
              {emoji}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── App root ─────────────────────────────────────────────────────────────────

export default function App() {
  const [saidYes, setSaidYes] = useState(false);

  return (
    <div
      className="min-h-screen"
      style={{
        background: saidYes
          ? undefined
          : "radial-gradient(ellipse at 40% 10%, oklch(0.93 0.06 355), oklch(0.92 0.05 310) 50%), radial-gradient(ellipse at 80% 90%, oklch(0.88 0.08 295), transparent 55%)",
      }}
    >
      <AnimatePresence mode="wait">
        {!saidYes ? (
          <motion.div
            key="proposal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          >
            <ProposalScreen onYes={() => setSaidYes(true)} />
          </motion.div>
        ) : (
          <motion.div
            key="celebration"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            <CelebrationScreen />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer */}
      <footer className="fixed bottom-0 left-0 right-0 z-10 py-2 text-center text-xs text-foreground/40">
        <a
          href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-primary/70 transition-colors"
        >
          © {new Date().getFullYear()}. Built with ❤️ using caffeine.ai
        </a>
      </footer>
    </div>
  );
}
