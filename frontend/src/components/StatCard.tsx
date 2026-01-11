import { ReactNode } from "react";

interface StatCardProps {
  label: string;
  value: ReactNode;
  sub?: string;
}

export default function StatCard({ label, value, sub }: StatCardProps) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-[0_16px_40px_rgba(15,23,42,0.08)]">
      <div className="text-sm text-slate-500">{label}</div>
      <div className="text-2xl font-semibold my-2">{value}</div>
      {sub ? <div className="text-xs text-slate-500">{sub}</div> : null}
    </div>
  );
}
