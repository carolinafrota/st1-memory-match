import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { ConfirmModal } from "@/components/ConfirmModal";

export type Lead = {
  id: string;
  nome: string;
  whatsapp: string;
  ganhou: boolean;
  created_at: string;
  lgpd_accepted?: boolean | null;
  lgpd_accepted_at?: string | null;
  lgpd_ip?: string | null;
};

export type LeadsFilter = "all" | "won" | "lost" | "today" | "lastHour";

const FILTERS: { id: LeadsFilter; label: string }[] = [
  { id: "all", label: "Todos" },
  { id: "won", label: "Completou no tempo" },
  { id: "lost", label: "Não completou" },
  { id: "today", label: "Hoje" },
  { id: "lastHour", label: "Última hora" },
];

function fmtPhone(d: string) {
  return d.length === 11
    ? `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`
    : d;
}

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function fmtDateBR(s: string) {
  const d = new Date(s);
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
}

function fmtTimeBR(s: string) {
  const d = new Date(s);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

function applyFilter(leads: Lead[], filter: LeadsFilter): Lead[] {
  const now = Date.now();
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);
  const sod = startOfDay.getTime();
  const hourAgo = now - 60 * 60 * 1000;

  return leads.filter((l) => {
    const t = new Date(l.created_at).getTime();
    switch (filter) {
      case "won":
        return l.ganhou === true;
      case "lost":
        return l.ganhou === false;
      case "today":
        return t >= sod;
      case "lastHour":
        return t >= hourAgo;
      default:
        return true;
    }
  });
}

function csvEscape(v: unknown): string {
  return `"${String(v ?? "").replace(/"/g, '""')}"`;
}

export function exportLeadsCsv(rows: Lead[], filename: string) {
  const header = [
    "Nome",
    "WhatsApp",
    "Completou no tempo",
    "Aceitou LGPD",
    "Data do aceite",
    "Hora do aceite",
    "IP",
    "Criado em",
  ];
  const body = rows.map((l) => [
    l.nome,
    l.whatsapp,
    l.ganhou ? "Sim" : "Não",
    l.lgpd_accepted ? "Sim" : "Não",
    l.lgpd_accepted_at ? fmtDateBR(l.lgpd_accepted_at) : "",
    l.lgpd_accepted_at ? fmtTimeBR(l.lgpd_accepted_at) : "",
    l.lgpd_ip ?? "",
    l.created_at,
  ]);
  const csv = [header, ...body]
    .map((r) => r.map(csvEscape).join(","))
    .join("\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function LeadsTable({
  allowDelete = false,
  showSeparateCsv = false,
}: {
  allowDelete?: boolean;
  showSeparateCsv?: boolean;
}) {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [filter, setFilter] = useState<LeadsFilter>("all");
  const [page, setPage] = useState(0);
  const pageSize = 20;
  const [confirm, setConfirm] = useState<
    | { type: "one"; id: string }
    | { type: "all-1" }
    | { type: "all-2" }
    | null
  >(null);

  const refresh = async () => {
    try {
      const { data } = await supabase
        .from("leads")
        .select("*")
        .order("created_at", { ascending: false });
      setLeads((data as Lead[]) || []);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    refresh();
  }, []);

  const filtered = useMemo(() => applyFilter(leads, filter), [leads, filter]);
  useEffect(() => setPage(0), [filter]);

  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const view = filtered.slice(page * pageSize, (page + 1) * pageSize);

  const deleteOne = async (id: string) => {
    await supabase.from("leads").delete().eq("id", id);
    refresh();
  };
  const deleteAll = async () => {
    await supabase
      .from("leads")
      .delete()
      .neq("id", "00000000-0000-0000-0000-000000000000");
    refresh();
  };

  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="admin-panel p-6 space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="text-2xl font-bold">Leads ({filtered.length})</h2>
        <div className="ml-auto flex flex-wrap gap-2">
          <button
            onClick={() => exportLeadsCsv(filtered, `leads-st1-${today}.csv`)}
            className="px-4 py-2 rounded-full bg-white/10 hover:bg-white/15 text-sm font-semibold"
          >
            ⬇ Exportar CSV
          </button>
          {showSeparateCsv && (
            <>
              <button
                onClick={() =>
                  exportLeadsCsv(
                    leads.filter((l) => l.ganhou),
                    `vencedores-st1-${today}.csv`,
                  )
                }
                className="px-4 py-2 rounded-full bg-green-600/80 hover:bg-green-600 text-sm font-semibold"
              >
                ⬇ Vencedores
              </button>
              <button
                onClick={() =>
                  exportLeadsCsv(
                    leads.filter((l) => !l.ganhou),
                    `eliminados-st1-${today}.csv`,
                  )
                }
                className="px-4 py-2 rounded-full bg-red-600/80 hover:bg-red-600 text-sm font-semibold"
              >
                ⬇ Eliminados
              </button>
            </>
          )}
          {allowDelete && (
            <button
              onClick={() => setConfirm({ type: "all-1" })}
              className="px-4 py-2 rounded-full bg-red-600 hover:bg-red-500 text-sm font-semibold"
            >
              Excluir todos
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            className={`px-4 py-2 rounded-full text-sm font-semibold transition ${
              filter === f.id
                ? "bg-st-orange text-white"
                : "bg-white/5 text-white/70 hover:bg-white/10"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto rounded-xl bg-white/[0.02]">
        <table className="w-full text-sm">
          <thead className="text-white/50 text-xs uppercase">
            <tr className="border-b border-white/10">
              <th className="text-left p-3">Resultado</th>
              <th className="text-left p-3">Nome</th>
              <th className="text-left p-3">WhatsApp</th>
              <th className="text-center p-3">LGPD</th>
              <th className="text-left p-3">Data/Hora</th>
              <th className="text-left p-3">IP</th>
              {allowDelete && <th className="p-3"></th>}
            </tr>
          </thead>
          <tbody>
            {view.length === 0 && (
              <tr>
                <td
                  colSpan={allowDelete ? 7 : 6}
                  className="p-8 text-center text-white/50"
                >
                  Nenhum lead encontrado.
                </td>
              </tr>
            )}
            {view.map((l) => (
              <tr key={l.id} className="border-b border-white/5">
                <td className="p-3 text-xl">{l.ganhou ? "🏆" : "❌"}</td>
                <td className="p-3 font-semibold">{l.nome}</td>
                <td className="p-3 text-white/70">{fmtPhone(l.whatsapp)}</td>
                <td className="p-3 text-center">
                  <span
                    className={
                      l.lgpd_accepted
                        ? "text-green-400 font-bold"
                        : "text-red-400 font-bold"
                    }
                  >
                    {l.lgpd_accepted ? "✓" : "✗"}
                  </span>
                </td>
                <td className="p-3 text-white/70 whitespace-nowrap">
                  {fmtDateBR(l.created_at)} {fmtTimeBR(l.created_at)}
                </td>
                <td className="p-3 text-white/50 text-xs">{l.lgpd_ip ?? "—"}</td>
                {allowDelete && (
                  <td className="p-3 text-right">
                    <button
                      onClick={() => setConfirm({ type: "one", id: l.id })}
                      className="text-white/40 hover:text-red-400 text-lg px-2"
                      title="Excluir"
                    >
                      🗑
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {pages > 1 && (
        <div className="flex justify-center items-center gap-3">
          <button
            disabled={page === 0}
            onClick={() => setPage((p) => p - 1)}
            className="px-3 py-1 rounded bg-white/10 disabled:opacity-30"
          >
            ←
          </button>
          <span className="text-sm text-white/60">
            {page + 1} / {pages}
          </span>
          <button
            disabled={page >= pages - 1}
            onClick={() => setPage((p) => p + 1)}
            className="px-3 py-1 rounded bg-white/10 disabled:opacity-30"
          >
            →
          </button>
        </div>
      )}

      {allowDelete && (
        <>
          <ConfirmModal
            open={confirm?.type === "one"}
            title="Excluir este lead?"
            destructive
            confirmText="Excluir"
            onCancel={() => setConfirm(null)}
            onConfirm={() => {
              if (confirm?.type === "one") deleteOne(confirm.id);
              setConfirm(null);
            }}
          />
          <ConfirmModal
            open={confirm?.type === "all-1"}
            title="Excluir TODOS os leads?"
            message="Esta ação é irreversível."
            destructive
            confirmText="Continuar"
            onCancel={() => setConfirm(null)}
            onConfirm={() => setConfirm({ type: "all-2" })}
          />
          <ConfirmModal
            open={confirm?.type === "all-2"}
            title="Tem certeza absoluta?"
            message="Todos os leads serão removidos permanentemente."
            destructive
            confirmText="Sim, excluir tudo"
            onCancel={() => setConfirm(null)}
            onConfirm={() => {
              deleteAll();
              setConfirm(null);
            }}
          />
        </>
      )}
    </div>
  );
}
