import { CheckCircle2 } from "lucide-react";
import { PublicPageShell } from "@/components/layouts/public-page-shell";

export default function StatusPage() {
  const services = [
    { name: "Pipeline API", status: "Operational" },
    { name: "Signal Ingestion Engine", status: "Operational" },
    { name: "PostgreSQL Database", status: "Operational" },
    { name: "CRM Sync Workers", status: "Operational" },
  ];

  return (
    <PublicPageShell
      title="System Status"
      subtitle="Live operational health for LeadAgent services."
    >
      <div className="mb-6 flex items-center gap-3 rounded-sm border border-[#BBF7D0] bg-[#F0FDF4] px-4 py-3 text-sm font-semibold text-[#166534]">
        <CheckCircle2 className="size-4 shrink-0" />
        All systems operational
      </div>
      <div className="divide-y divide-[#EFECE4] rounded-sm border border-[#DDD8CE]">
        {services.map((s) => (
          <div key={s.name} className="flex items-center justify-between px-4 py-3.5 text-sm">
            <span className="font-semibold text-[#141312]">{s.name}</span>
            <span className="rounded-sm bg-[#DCFCE7] px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-[#166534]">
              {s.status}
            </span>
          </div>
        ))}
      </div>
    </PublicPageShell>
  );
}
