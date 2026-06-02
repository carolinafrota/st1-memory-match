import { supabase } from "@/integrations/supabase/client";
import { DEFAULT_MSGS, DEFAULT_EMOJIS, type GameMsgs } from "./gameData";

const MSGS_KEY = "st1_msgs";
const CARDS_KEY = "st1_cards";

export type CardImages = Record<string, string>; // index "0".."5" -> base64 dataurl

export function loadLocalMsgs(): GameMsgs {
  try {
    const raw = localStorage.getItem(MSGS_KEY);
    if (raw) return { ...DEFAULT_MSGS, ...JSON.parse(raw) };
  } catch {}
  return DEFAULT_MSGS;
}

export function saveLocalMsgs(m: GameMsgs) {
  localStorage.setItem(MSGS_KEY, JSON.stringify(m));
}

export function loadLocalCards(): CardImages {
  try {
    const raw = localStorage.getItem(CARDS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return {};
}

export function saveLocalCards(c: CardImages) {
  localStorage.setItem(CARDS_KEY, JSON.stringify(c));
}

export async function fetchRemoteConfig(): Promise<{
  msgs: GameMsgs;
  cards: CardImages;
} | null> {
  try {
    const { data, error } = await supabase
      .from("game_config")
      .select("msgs, card_images")
      .eq("id", 1)
      .maybeSingle();
    if (error || !data) return null;
    const msgs = { ...DEFAULT_MSGS, ...((data.msgs as Partial<GameMsgs>) || {}) };
    const cards = (data.card_images as CardImages) || {};
    saveLocalMsgs(msgs);
    saveLocalCards(cards);
    return { msgs, cards };
  } catch {
    return null;
  }
}

export async function saveRemoteConfig(msgs: GameMsgs, cards: CardImages) {
  saveLocalMsgs(msgs);
  saveLocalCards(cards);
  try {
    await supabase
      .from("game_config")
      .upsert({ id: 1, msgs, card_images: cards, updated_at: new Date().toISOString() });
  } catch {}
}

export function getCardFace(cards: CardImages, idx: number): string {
  return cards[String(idx)] || DEFAULT_EMOJIS[idx];
}
export function isImageFace(face: string): boolean {
  return face.startsWith("data:");
}
