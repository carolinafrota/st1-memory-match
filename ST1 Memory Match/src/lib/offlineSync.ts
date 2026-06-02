import { supabase } from "@/integrations/supabase/client";

const QUEUE_KEY = "offline_leads";

export type OfflineLead = {
  id: string; // local uuid
  nome: string;
  whatsapp: string;
  ganhou: boolean;
  created_at: string;
};

export function getQueue(): OfflineLead[] {
  try {
    return JSON.parse(localStorage.getItem(QUEUE_KEY) || "[]");
  } catch {
    return [];
  }
}

export function setQueue(q: OfflineLead[]) {
  localStorage.setItem(QUEUE_KEY, JSON.stringify(q));
}

export function pushQueue(lead: OfflineLead) {
  const q = getQueue();
  q.push(lead);
  setQueue(q);
}

export function updateQueueGanhou(whatsapp: string, ganhou: boolean) {
  const q = getQueue().map((l) =>
    l.whatsapp === whatsapp ? { ...l, ganhou } : l
  );
  setQueue(q);
}

export function existsInQueue(whatsapp: string): boolean {
  return getQueue().some((l) => l.whatsapp === whatsapp);
}

export async function syncQueue(): Promise<number> {
  if (!navigator.onLine) return 0;
  const q = getQueue();
  if (!q.length) return 0;
  let synced = 0;
  const remaining: OfflineLead[] = [];
  for (const lead of q) {
    try {
      const { error } = await supabase
        .from("leads")
        .upsert(
          { nome: lead.nome, whatsapp: lead.whatsapp, ganhou: lead.ganhou },
          { onConflict: "whatsapp" }
        );
      if (error && error.code !== "23505") {
        remaining.push(lead);
      } else {
        synced++;
      }
    } catch {
      remaining.push(lead);
    }
  }
  setQueue(remaining);
  return synced;
}

export function setupAutoSync() {
  if (typeof window === "undefined") return;
  window.addEventListener("online", () => {
    syncQueue().catch(() => {});
  });
  if (navigator.onLine) syncQueue().catch(() => {});
}
