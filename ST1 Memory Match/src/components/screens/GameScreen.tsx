import { useEffect, useMemo, useRef, useState } from "react";
import type { GameMsgs } from "@/lib/gameData";
import { type CardImages, getCardFace, isImageFace } from "@/lib/configStore";
import { playTick } from "@/lib/sounds";

function CardImage({ src }: { src: string }) {
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    const img = new Image();
    img.decoding = "sync";
    img.loading = "eager";
    img.fetchPriority = "high";
    img.onload = () => setLoaded(true);
    img.src = src;
    if (img.complete) setLoaded(true);
  }, [src]);
  return (
    <div className="relative w-[75%] h-[75%] flex items-center justify-center">
      {!loaded && (
        <div className="absolute inset-0 rounded-lg st-shimmer" />
      )}
      <div
        role="img"
        aria-label=""
        className={`w-full h-full ${loaded ? "st-fade-in" : "opacity-0"}`}
        style={{
          backgroundImage: `url("${src}")`,
          backgroundSize: "contain",
          backgroundRepeat: "no-repeat",
          backgroundPosition: "center",
          willChange: "opacity",
        }}
      />
    </div>
  );
}


type Card = { id: number; pairIdx: number; face: string };

function shuffle<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5);
}

export function GameScreen({
  msgs,
  cards,
  playerName,
  onWin,
  onLose,
}: {
  msgs: GameMsgs;
  cards: CardImages;
  playerName: string;
  onWin: () => void;
  onLose: () => void;
}) {
  const deck = useMemo<Card[]>(() => {
    const pairs: Card[] = [];
    for (let i = 0; i < 6; i++) {
      const face = getCardFace(cards, i);
      pairs.push({ id: i * 2, pairIdx: i, face });
      pairs.push({ id: i * 2 + 1, pairIdx: i, face });
    }
    return shuffle(pairs);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<Set<number>>(new Set());
  const [lock, setLock] = useState(false);
  const [remaining, setRemaining] = useState(msgs.timerSeconds);
  const finishedRef = useRef(false);

  // Timer
  useEffect(() => {
    if (finishedRef.current) return;
    const t = setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) {
          clearInterval(t);
          if (!finishedRef.current) {
            finishedRef.current = true;
            onLose();
          }
          return 0;
        }
        playTick(r <= 11);
        return r - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [onLose]);

  // Win
  useEffect(() => {
    if (matched.size === 6 && !finishedRef.current) {
      finishedRef.current = true;
      setTimeout(onWin, 400);
    }
  }, [matched, onWin]);

  const click = (idx: number) => {
    if (lock) return;
    if (flipped.includes(idx)) return;
    if (matched.has(deck[idx].pairIdx)) return;
    const next = [...flipped, idx];
    setFlipped(next);
    if (next.length === 2) {
      setLock(true);
      const [a, b] = next;
      if (deck[a].pairIdx === deck[b].pairIdx) {
        setTimeout(() => {
          setMatched((m) => new Set(m).add(deck[a].pairIdx));
          setFlipped([]);
          setLock(false);
        }, 400);
      } else {
        setTimeout(() => {
          setFlipped([]);
          setLock(false);
        }, 800);
      }
    }
  };

  const mm = String(Math.floor(remaining / 60)).padStart(2, "0");
  const ss = String(remaining % 60).padStart(2, "0");
  const pct = (remaining / msgs.timerSeconds) * 100;
  const low = pct < 30;

  return (
    <div className="st-grid-bg w-full h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 gap-4">
        <img src="/logo.png" alt="ST1" className="h-12 w-auto" />
        <div className="text-white/80 font-semibold truncate max-w-[30%]">
          {playerName}
        </div>
      </div>

      {/* Progress */}
      <div className="px-6">
        <div className="h-2 bg-white/10 rounded-full overflow-hidden">
          <div
            className="h-full w-full rounded-full origin-left"
            style={{
              transform: `scaleX(${pct / 100})`,
              transition: "transform 300ms ease-out",
              willChange: "transform",
              background: low
                ? "#ef4444"
                : "linear-gradient(90deg, #2B35A8, #FF6500)",
            }}
          />
        </div>
      </div>


      {/* Timer between bar and cards */}
      <div className="flex justify-center pt-3">
        <div className="text-white font-black tabular-nums text-5xl">
          {mm}:{ss}
        </div>
      </div>

      {/* Grid centered */}
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="grid grid-cols-3 gap-2">

          {deck.map((c, i) => {
            const isFlipped =
              flipped.includes(i) || matched.has(c.pairIdx);
            const isMatched = matched.has(c.pairIdx);
            return (
              <button
                key={c.id}
                onClick={() => click(i)}
                className="flip-card"
                style={{
                  width: "clamp(96px, 26vw, 240px)",
                  height: "clamp(96px, 26vw, 240px)",
                }}
              >
                <div className={`flip-inner ${isFlipped ? "is-flipped" : ""}`}>
                  <div className="flip-face flip-front">
                    <img
                      src="/logo.png"
                      alt=""
                      className="w-[55%] opacity-60"
                    />
                  </div>
                  <div className={`flip-face flip-back ${isMatched ? "matched" : ""}`}>
                    {isImageFace(c.face) ? (
                      <CardImage src={c.face} />
                    ) : (
                      <span className="text-[clamp(36px,7vw,80px)]">{c.face}</span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
