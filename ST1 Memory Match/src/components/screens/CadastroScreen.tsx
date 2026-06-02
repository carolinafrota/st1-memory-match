import { useState } from "react";
import type { GameMsgs } from "@/lib/gameData";
import { maskWhatsapp, validateWhatsapp } from "@/lib/gameData";
import { supabase } from "@/integrations/supabase/client";
import { existsInQueue, pushQueue, type OfflineLead } from "@/lib/offlineSync";

export function CadastroScreen({
  msgs,
  onSuccess,
}: {
  msgs: GameMsgs;
  onSuccess: (lead: { nome: string; whatsapp: string }) => void;
}) {
  const [nome, setNome] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [lgpd, setLgpd] = useState(false);
  const [lgpdOpen, setLgpdOpen] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const nomeOk = nome.trim().length >= 3;
  const whatsErr = validateWhatsapp(whatsapp);
  const whatsOk = !whatsErr;
  const canSubmit = nomeOk && whatsOk && lgpd && !loading;

  const submit = async () => {
    if (!canSubmit) return;
    setErr(null);
    setLoading(true);
    const digits = whatsapp.replace(/\D/g, "");

    try {
      // duplicate check (remote)
      let isDup = false;
      try {
        const { data } = await supabase
          .from("leads")
          .select("id")
          .eq("whatsapp", digits)
          .maybeSingle();
        if (data) isDup = true;
      } catch {
        // offline – check local queue
      }
      if (!isDup && existsInQueue(digits)) isDup = true;
      if (isDup) {
        setErr("Este número já participou. Cada número pode jogar apenas uma vez.");
        setLoading(false);
        return;
      }

      // capture IP (best-effort, ignore failures)
      let ip: string | null = null;
      try {
        const r = await fetch("https://api.ipify.org?format=json");
        if (r.ok) ip = (await r.json()).ip ?? null;
      } catch {
        // offline – no IP
      }
      const acceptedAt = new Date().toISOString();

      // insert (online), fallback queue
      try {
        const { error } = await supabase
          .from("leads")
          .insert({
            nome: nome.trim(),
            whatsapp: digits,
            ganhou: false,
            lgpd_accepted: true,
            lgpd_accepted_at: acceptedAt,
            lgpd_ip: ip,
          });
        if (error) {
          if (error.code === "23505") {
            setErr("Este número já participou. Cada número pode jogar apenas uma vez.");
            setLoading(false);
            return;
          }
          throw error;
        }
      } catch {
        const lead: OfflineLead = {
          id: crypto.randomUUID(),
          nome: nome.trim(),
          whatsapp: digits,
          ganhou: false,
          created_at: acceptedAt,
        };
        pushQueue(lead);
      }

      onSuccess({ nome: nome.trim(), whatsapp: digits });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="st-grid-bg w-full h-full flex flex-col items-center px-[6vw] py-[4vh] overflow-y-auto st-scroll">
      <img src="/logo.png" alt="ST1" className="w-[18vw] max-w-[180px] mb-[2vh]" />
      <img
        src="/mascote-apontando.png"
        alt=""
        className="w-[26vw] max-w-[240px] [animation:float_3s_ease-in-out_infinite]"
      />
      <h2 className="text-white font-bold text-[clamp(24px,4vw,42px)] my-[2vh] text-center">
        {msgs.cadastroTitle}
      </h2>

      <div className="w-full max-w-[640px] flex flex-col gap-4">
        <label className="flex flex-col gap-2">
          <span className="text-st-orange uppercase tracking-wider text-sm font-semibold">
            NOME E SOBRENOME:
          </span>
          <input
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            placeholder="Seu nome"
            className="bg-white/5 border-2 border-white/10 focus:border-st-orange rounded-2xl px-6 py-5 text-white text-xl outline-none transition"
          />
          {nome && !nomeOk && (
            <span className="text-red-400 text-sm">Nome deve ter pelo menos 3 caracteres.</span>
          )}
        </label>

        <label className="flex flex-col gap-2">
          <span className="text-st-orange uppercase tracking-wider text-sm font-semibold">
            WhatsApp
          </span>
          <input
            inputMode="numeric"
            value={whatsapp}
            onChange={(e) => setWhatsapp(maskWhatsapp(e.target.value))}
            placeholder="(11) 99999-9999"
            className="bg-white/5 border-2 border-white/10 focus:border-st-orange rounded-2xl px-6 py-5 text-white text-xl outline-none transition"
          />
          {whatsapp && whatsErr && (
            <span className="text-red-400 text-sm">{whatsErr}</span>
          )}
        </label>

        <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
          <button
            type="button"
            onClick={() => setLgpdOpen((o) => !o)}
            className="w-full flex items-center gap-3 px-5 py-4 text-left"
          >
            <span
              className={`w-7 h-7 rounded-md border-2 flex items-center justify-center shrink-0 ${
                lgpd ? "bg-st-orange border-st-orange" : "border-white/30"
              }`}
              onClick={(e) => {
                e.stopPropagation();
                setLgpd((v) => !v);
              }}
            >
              {lgpd && <span className="text-white font-bold">✓</span>}
            </span>
            <span className="flex-1 text-white text-sm">
              Li e concordo com os termos de privacidade
            </span>
            <span
              className={`text-white/70 transition-transform ${
                lgpdOpen ? "rotate-180" : ""
              }`}
            >
              ▾
            </span>
          </button>
          {lgpdOpen && (
            <div className="px-5 pb-4 max-h-[120px] overflow-y-auto st-scroll text-white/60 text-xs whitespace-pre-line border-t border-white/5 pt-3">
              {msgs.lgpdText}
            </div>
          )}
        </div>

        {err && (
          <div className="bg-red-500/15 border border-red-500/40 text-red-200 rounded-xl px-4 py-3 text-sm">
            {err}
          </div>
        )}

        <button
          onClick={submit}
          disabled={!canSubmit}
          className={`mt-2 rounded-full px-8 py-6 text-2xl font-black uppercase min-h-[120px] transition ${
            canSubmit
              ? "st-cta st-cta-pulse"
              : "bg-[#111c3a] text-white/40 cursor-not-allowed"
          }`}
        >
          {loading ? "Aguarde…" : "JOGAR AGORA!"}
        </button>
      </div>
    </div>
  );
}
