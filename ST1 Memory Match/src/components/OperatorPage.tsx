import { useEffect } from "react";
import { LeadsTable } from "@/components/AdminLeadsTable";
import { LoginGate, useSessionAuth } from "@/lib/adminAuth";

const LEADS_PASSWORD =
  (import.meta.env.VITE_LEADS_PASSWORD as string | undefined) || "Corrid@2026";

export function OperatorPage() {
  const { authed, login, logout } = useSessionAuth(
    "st1_leads_auth",
    LEADS_PASSWORD,
  );

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "auto";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  if (!authed) {
    return <LoginGate title="Operador — Acesso restrito" onSubmit={login} />;
  }

  return (
    <div className="min-h-screen w-full bg-st-bg text-white">
      <header className="border-b border-white/10 px-6 py-4 flex items-center gap-4 sticky top-0 bg-st-bg/95 backdrop-blur z-10">
        <img src="/logo.png" alt="ST1" className="h-10" />
        <h1 className="text-xl font-bold">Operador · Leads</h1>
        <button
          onClick={logout}
          className="ml-auto px-3 py-2 rounded-full bg-white/5 hover:bg-white/10 text-xs text-white/60"
        >
          Sair
        </button>
      </header>

      <main className="max-w-6xl mx-auto p-6">
        <LeadsTable showSeparateCsv />
      </main>
    </div>
  );
}
