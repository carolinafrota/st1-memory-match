import { useEffect } from "react";
import type { GameMsgs } from "@/lib/gameData";
import { playWin, playLose } from "@/lib/sounds";

function fallingConfetti(): () => void {
  if (typeof window === "undefined") return () => {};
  const COLORS = ["#ff7400", "#ffffff", "#333399", "#ffb347", "#4cffb0"];
  const COUNT = 200;
  const DURATION = 20000;

  const canvas = document.createElement("canvas");
  canvas.style.cssText =
    "position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:9999;";
  document.body.appendChild(canvas);
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    canvas.remove();
    return () => {};
  }

  let dpr = window.devicePixelRatio || 1;
  const sizeCanvas = () => {
    dpr = window.devicePixelRatio || 1;
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  sizeCanvas();
  window.addEventListener("resize", sizeCanvas);

  const W = () => window.innerWidth;
  const H = () => window.innerHeight;

  const particles = Array.from({ length: COUNT }, () => ({
    baseX: Math.random() * W(),
    y: -Math.random() * H(),
    size: 6 + Math.random() * 6,
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
    shape: Math.random() < 0.5 ? "rect" : "circle",
    vy: 40 + Math.random() * 40,
    swayAmp: 15 + Math.random() * 25,
    swayFreq: 0.8 + Math.random() * 0.8,
    phase: Math.random() * Math.PI * 2,
    rot: Math.random() * Math.PI * 2,
    vrot: (Math.random() - 0.5) * 4,
  }));

  const start = performance.now();
  let last = start;
  let raf = 0;
  let stopped = false;

  const stop = () => {
    if (stopped) return;
    stopped = true;
    cancelAnimationFrame(raf);
    window.removeEventListener("resize", sizeCanvas);
    canvas.remove();
  };

  const tick = (now: number) => {
    const elapsed = now - start;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    ctx.clearRect(0, 0, W(), H());
    const t = elapsed / 1000;
    for (const p of particles) {
      p.y += p.vy * dt;
      p.rot += p.vrot * dt;
      const x = p.baseX + Math.sin((t + p.phase) * p.swayFreq) * p.swayAmp;
      ctx.save();
      ctx.translate(x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      if (p.shape === "rect") {
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    if (elapsed < DURATION) {
      raf = requestAnimationFrame(tick);
    } else {
      stop();
    }
  };
  raf = requestAnimationFrame(tick);

  return stop;
}

function ResultBase({
  bgClass,
  mascot,
  icon,
  title,
  message,
  onReplay,
}: {
  bgClass: string;
  mascot: string;
  icon: string;
  title: string;
  message: string;
  onReplay: () => void;
}) {
  return (
    <div className={`${bgClass} w-full h-full flex flex-col items-center justify-center px-[6vw] py-[6vh] text-center gap-[3vh]`}>
      <img src="/logo.png" alt="ST1" className="w-[18vw] max-w-[180px]" />
      <img
        src={mascot}
        alt=""
        className="w-auto max-w-full max-h-[45vh] object-contain [animation:float_3s_ease-in-out_infinite]"
      />
      {icon && <div className="text-[clamp(56px,10vw,120px)]">{icon}</div>}
      <h1 className="text-white font-black text-[clamp(36px,6vw,72px)]">{title}</h1>
      <p className="text-white/80 text-[clamp(18px,2.4vw,28px)] whitespace-pre-line max-w-[80vw]">
        {message}
      </p>
      <button
        onClick={onReplay}
        className="st-cta st-cta-pulse px-12 py-6 text-2xl min-h-[120px] min-w-[60vw]"
      >
        🔄 Jogar Novamente
      </button>
    </div>
  );
}

export function WinScreen({ msgs, onReplay }: { msgs: GameMsgs; onReplay: () => void }) {
  useEffect(() => { playWin(); return fallingConfetti(); }, []);
  return (
    <ResultBase
      bgClass="st-grid-bg-win"
      mascot="/mascote-braco.png"
      icon=""
      title={msgs.winTitle}
      message={msgs.winMessage}
      onReplay={onReplay}
    />
  );
}

export function LoseScreen({ msgs, onReplay }: { msgs: GameMsgs; onReplay: () => void }) {
  useEffect(() => { playLose(); }, []);
  return (
    <ResultBase
      bgClass="st-grid-bg-lose"
      mascot="/mascote-apontando.png"
      icon=""
      title={msgs.loseTitle}
      message={msgs.loseMessage}
      onReplay={onReplay}
    />
  );
}
