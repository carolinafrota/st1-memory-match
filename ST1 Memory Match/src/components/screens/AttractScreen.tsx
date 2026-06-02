import type { GameMsgs } from "@/lib/gameData";

export function AttractScreen({
  msgs,
  onStart,
  ready = true,
}: {
  msgs: GameMsgs;
  onStart: () => void;
  ready?: boolean;
}) {
  return (
    <button
      onClick={() => ready && onStart()}
      className="st-grid-bg w-full h-full flex flex-col items-center justify-between py-[6vh] px-[4vw] text-center"
    >
      <div className="flex flex-col items-center gap-[2vh]">
        <img
          src="/logo.png"
          alt="ST1 Internet"
          className="w-[28vw] max-w-[280px] drop-shadow-[0_0_24px_rgba(255,101,0,0.5)]"
        />
        <div className="text-st-orange uppercase font-semibold tracking-[0.4em] text-2xl">
          {msgs.attractSubtitle}
        </div>
        <h1 className="text-white font-black uppercase leading-[0.95] text-[clamp(40px,8vw,96px)] whitespace-pre-line mt-[6vh]">
          {msgs.attractTitle}
        </h1>
      </div>

      <img
        src="/mascote-corrida.png"
        alt=""
        className="w-auto max-w-full max-h-[45vh] object-contain [animation:float_3s_ease-in-out_infinite] drop-shadow-[0_20px_30px_rgba(0,0,0,0.5)]"
      />

      <div className="flex flex-col items-center gap-3">
        <div
          className={`st-cta ${ready ? "st-cta-pulse" : ""} px-[6vw] py-[2.4vh] text-[clamp(20px,3vw,32px)] uppercase min-w-[60vw] min-h-[120px] flex items-center justify-center`}
        >
          {ready ? (
            msgs.ctaText
          ) : (
            <span aria-label="Carregando" className="tracking-[0.6em]">
              <span className="st-dot">•</span>
              <span className="st-dot">•</span>
              <span className="st-dot">•</span>
            </span>
          )}
        </div>
        <div className="text-white/70 text-[clamp(14px,1.6vw,18px)]">
          {msgs.ctaSub}
        </div>
        <div className="text-white/30 text-[10px] tracking-[0.3em] uppercase mt-[2vh]">
          {msgs.footer}
        </div>
      </div>
    </button>
  );
}
