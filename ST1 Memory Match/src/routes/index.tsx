import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { useFullscreen, enterFullscreen } from "@/hooks/useFullscreen";
import { AttractScreen } from "@/components/screens/AttractScreen";
import { CadastroScreen } from "@/components/screens/CadastroScreen";
import { GameScreen } from "@/components/screens/GameScreen";
import { WinScreen, LoseScreen } from "@/components/screens/ResultScreens";
import { DEFAULT_MSGS, type GameMsgs } from "@/lib/gameData";
import {
  fetchRemoteConfig,
  loadLocalCards,
  loadLocalMsgs,
  isImageFace,
  getCardFace,
  type CardImages,
} from "@/lib/configStore";
import { setupAutoSync, updateQueueGanhou } from "@/lib/offlineSync";
import { supabase } from "@/integrations/supabase/client";
import { preloadMascots, preloadList } from "@/lib/preloadImages";


export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ST1 — Jogo da Memória" },
      { name: "description", content: "Jogo da memória interativo ST1 Internet." },
      { name: "viewport", content: "width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" },
    ],
  }),
  component: KioskApp,
});

type Stage = "attract" | "cadastro" | "game" | "win" | "lose";

function cardImageUrls(cards: CardImages): string[] {
  const urls: string[] = [];
  for (let i = 0; i < 6; i++) {
    const face = getCardFace(cards, i);
    if (isImageFace(face)) urls.push(face);
  }
  return urls;
}

function KioskApp() {
  const [needsTap, setNeedsTap] = useState(true);
  const [stage, setStage] = useState<Stage>("attract");
  const [msgs, setMsgs] = useState<GameMsgs>(DEFAULT_MSGS);
  const [cards, setCards] = useState<CardImages>({});
  const [player, setPlayer] = useState<{ nome: string; whatsapp: string } | null>(null);
  const [assetsReady, setAssetsReady] = useState(false);

  useFullscreen(!needsTap);

  // Load config + setup sync, then preload all images (mascots + card images)
  useEffect(() => {
    const localMsgs = loadLocalMsgs();
    const localCards = loadLocalCards();
    setMsgs(localMsgs);
    setCards(localCards);
    setupAutoSync();

    let cancelled = false;

    (async () => {
      const remote = await fetchRemoteConfig();
      const finalCards = remote?.cards ?? localCards;
      if (!cancelled && remote) {
        setMsgs(remote.msgs);
        setCards(remote.cards);
      }
      await Promise.all([
        preloadMascots(),
        preloadList(cardImageUrls(finalCards)),
      ]);
      if (!cancelled) setAssetsReady(true);
    })();

    return () => {
      cancelled = true;
    };
  }, []);


  const startSession = useCallback(() => {
    enterFullscreen();
    setNeedsTap(false);
  }, []);

  const handleWin = useCallback(async () => {
    if (player) {
      try {
        await supabase
          .from("leads")
          .update({ ganhou: true })
          .eq("whatsapp", player.whatsapp);
      } catch {
        // offline – just update queue
      }
      updateQueueGanhou(player.whatsapp, true);
    }
    setStage("win");
  }, [player]);

  const handleLose = useCallback(() => setStage("lose"), []);

  const reset = useCallback(() => {
    setPlayer(null);
    setStage("attract");
  }, []);

  if (needsTap) {
    return (
      <div className="st-grid-bg w-full h-full flex flex-col items-center justify-center text-center px-6">
        <img src="/logo.png" alt="ST1" className="w-[180px] mb-8" />
        <button
          onClick={startSession}
          className="st-cta st-cta-pulse px-12 py-8 text-3xl font-black uppercase min-h-[140px] min-w-[60vw]"
        >
          TOQUE PARA INICIAR
        </button>
        <p className="text-white/60 mt-6 text-sm">Modo totem fullscreen</p>
      </div>
    );
  }

  return (
    <div className="w-screen h-screen overflow-hidden">
      {stage === "attract" && (
        <AttractScreen
          msgs={msgs}
          ready={assetsReady}
          onStart={() => setStage("cadastro")}
        />
      )}
      {stage === "cadastro" && (
        <CadastroScreen
          msgs={msgs}
          onSuccess={(p) => {
            setPlayer(p);
            setStage("game");
          }}
        />
      )}
      {stage === "game" && player && (
        <GameScreen
          msgs={msgs}
          cards={cards}
          playerName={player.nome}
          onWin={handleWin}
          onLose={handleLose}
        />
      )}

      {stage === "win" && <WinScreen msgs={msgs} onReplay={reset} />}
      {stage === "lose" && <LoseScreen msgs={msgs} onReplay={reset} />}
    </div>
  );
}
