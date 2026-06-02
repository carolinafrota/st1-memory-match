import { createFileRoute } from "@tanstack/react-router";
import { OperatorPage } from "@/components/OperatorPage";

export const Route = createFileRoute("/admin/leads")({
  head: () => ({
    meta: [
      { title: "ST1 — Operador de Leads" },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: OperatorPage,
});
