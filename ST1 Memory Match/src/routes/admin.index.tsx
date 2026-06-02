import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  fetchRemoteConfig,
  loadLocalCards,
  loadLocalMsgs,
  saveRemoteConfig,
  type CardImages,
} from "@/lib/configStore";
import { DEFAULT_EMOJIS, DEFAULT_MSGS, type GameMsgs } from "@/lib/gameData";
import { LeadsTable } from "@/components/AdminLeadsTable";
import { LoginGate, useSessionAuth } from "@/lib/adminAuth";

const ADMIN_PASSWORD =
  (import.meta.env.VITE_ADMIN_PASSWORD as string | undefined) || "admin123";

export const Route = createFileRoute("/admin/")({
  head: () => ({
    meta: [{ title: "ST1 — Admin" }],
  }),
  component: AdminPage,
});

type Tab = "leads" | "cards" | "msgs";

function AdminPage() {
  const { authed, login, logout } = useSessionAuth(
    "st1_admin_auth",
    ADMIN_PASSWORD,
  );
  const [tab, setTab] = useState<Tab>("leads");

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "auto";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);


  if (!authed) {
    return <LoginGate title="Admin — Acesso master" onSubmit={login} />;
  }

  return (
    <div className="min-h-screen w-full bg-st-bg text-white">
      <header className="border-b border-white/10 px-6 py-4 flex items-center gap-4 sticky top-0 bg-st-bg/95 backdrop-blur z-10">
        <img src="/logo.png" alt="ST1" className="h-10" />
        <h1 className="text-xl font-bold">Admin · ST1 Jogo da Memória</h1>
        <div className="ml-auto flex gap-2 items-center">
          {(["leads", "cards", "msgs"] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-5 py-2 rounded-full font-semibold text-sm uppercase tracking-wide transition ${
                tab === t
                  ? "bg-st-orange text-white"
                  : "bg-white/5 text-white/70 hover:bg-white/10"
              }`}
            >
              {t === "leads" && "📋 Leads"}
              {t === "cards" && "🃏 Cartas"}
              {t === "msgs" && "✏️ Mensagens"}
            </button>
          ))}
          <button
            onClick={logout}
            className="ml-2 px-3 py-2 rounded-full bg-white/5 hover:bg-white/10 text-xs text-white/60"
            title="Sair"
          >
            Sair
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-6">
        {tab === "leads" && <LeadsTable allowDelete />}
        {tab === "cards" && <CardsTab />}
        {tab === "msgs" && <MsgsTab />}
      </main>
    </div>
  );
}

/* ---------------- Cards ---------------- */

function CardsTab() {
  const [cards, setCards] = useState<CardImages>({});
  const [msgs, setMsgs] = useState<GameMsgs>(DEFAULT_MSGS);
  const inputs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    setCards(loadLocalCards());
    setMsgs(loadLocalMsgs());
    fetchRemoteConfig().then((c) => {
      if (c) {
        setCards(c.cards);
        setMsgs(c.msgs);
      }
    });
  }, []);

  const onUpload = (idx: number, file: File) => {
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = String(reader.result);
      const next = { ...cards, [String(idx)]: dataUrl };
      setCards(next);
      await saveRemoteConfig(msgs, next);
    };
    reader.readAsDataURL(file);
  };

  const remove = async (idx: number) => {
    const next = { ...cards };
    delete next[String(idx)];
    setCards(next);
    await saveRemoteConfig(msgs, next);
  };

  return (
    <div className="admin-panel p-6 space-y-5">
      <h2 className="text-2xl font-bold">Cartas (6 pares)</h2>
      <p className="text-white/60 text-sm">
        Faça upload de PNG/WEBP/JPEG para personalizar cada par. Sem imagem,
        usamos o emoji padrão.
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {DEFAULT_EMOJIS.map((emoji, i) => {
          const face = cards[String(i)];
          return (
            <div
              key={i}
              className="bg-white/[0.03] border border-white/10 rounded-2xl p-4 flex items-center gap-4"
            >
              <div className="w-[60px] h-[60px] rounded-lg bg-white flex items-center justify-center overflow-hidden shrink-0">
                {face ? (
                  <img src={face} alt="" className="w-[38px] h-[38px] object-contain" />
                ) : (
                  <span className="text-3xl">{emoji}</span>
                )}
              </div>
              <div className="flex-1">
                <div className="text-sm font-semibold">Par #{i + 1}</div>
                <div className="text-xs text-white/50">
                  {face ? "Imagem personalizada" : `Emoji ${emoji}`}
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => inputs.current[i]?.click()}
                  className="px-3 py-2 rounded-full bg-st-orange text-white text-xs font-bold"
                >
                  📁 Upload
                </button>
                <input
                  ref={(el) => {
                    inputs.current[i] = el;
                  }}
                  type="file"
                  accept="image/png,image/webp,image/jpeg"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) onUpload(i, f);
                    e.target.value = "";
                  }}
                />
                {face && (
                  <button
                    onClick={() => remove(i)}
                    className="px-3 py-2 rounded-full bg-white/10 text-white text-xs"
                    title="Remover"
                  >
                    ✕
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ---------------- Messages ---------------- */

const FIELDS: Array<{
  key: keyof GameMsgs;
  label: string;
  type: "input" | "textarea" | "number";
  rows?: number;
}> = [
  { key: "attractSubtitle", label: "Subtítulo da atração", type: "input" },
  { key: "attractTitle", label: "Título da atração", type: "textarea", rows: 2 },
  { key: "ctaText", label: "Texto do botão CTA", type: "input" },
  { key: "ctaSub", label: "Sub do botão CTA", type: "input" },
  { key: "cadastroTitle", label: "Título do cadastro", type: "input" },
  { key: "lgpdText", label: "Texto LGPD", type: "textarea", rows: 7 },
  { key: "winTitle", label: "Título — ganhou", type: "input" },
  { key: "winMessage", label: "Mensagem — ganhou", type: "textarea", rows: 3 },
  { key: "loseTitle", label: "Título — perdeu", type: "input" },
  { key: "loseMessage", label: "Mensagem — perdeu", type: "textarea", rows: 2 },
  { key: "timerSeconds", label: "Timer (segundos)", type: "number" },
  { key: "footer", label: "Rodapé", type: "input" },
];

function MsgsTab() {
  const [msgs, setMsgs] = useState<GameMsgs>(DEFAULT_MSGS);
  const [saved, setSaved] = useState(false);
  const cards = useMemo(() => loadLocalCards(), []);

  useEffect(() => {
    setMsgs(loadLocalMsgs());
    fetchRemoteConfig().then((c) => c && setMsgs(c.msgs));
  }, []);

  const update = <K extends keyof GameMsgs>(key: K, val: GameMsgs[K]) => {
    setMsgs((m) => ({ ...m, [key]: val }));
    setSaved(false);
  };

  const save = async () => {
    await saveRemoteConfig(msgs, cards);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="admin-panel p-6 space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Mensagens</h2>
        <button onClick={save} className="st-cta px-6 py-3 text-sm">
          💾 Salvar
        </button>
      </div>
      {saved && (
        <div className="text-green-400 text-sm">✓ Salvo com sucesso.</div>
      )}
      <div className="grid gap-5">
        {FIELDS.map((f) => (
          <label key={f.key} className="flex flex-col gap-2">
            <span className="text-st-orange uppercase tracking-wider text-xs font-bold">
              {f.label}
            </span>
            {f.type === "input" && (
              <input
                value={msgs[f.key] as string}
                onChange={(e) => update(f.key, e.target.value as GameMsgs[typeof f.key])}
                className="bg-white/5 border border-white/10 rounded-lg px-4 py-3 outline-none focus:border-st-orange"
              />
            )}
            {f.type === "number" && (
              <input
                type="number"
                value={msgs[f.key] as number}
                onChange={(e) =>
                  update(f.key, Number(e.target.value) as GameMsgs[typeof f.key])
                }
                className="bg-white/5 border border-white/10 rounded-lg px-4 py-3 outline-none focus:border-st-orange w-32"
              />
            )}
            {f.type === "textarea" && (
              <textarea
                rows={f.rows}
                value={msgs[f.key] as string}
                onChange={(e) => update(f.key, e.target.value as GameMsgs[typeof f.key])}
                className="bg-white/5 border border-white/10 rounded-lg px-4 py-3 outline-none focus:border-st-orange resize-y"
              />
            )}
          </label>
        ))}
      </div>
    </div>
  );
}
