import { ReactNode } from "react";

interface StatCardProps {
  label: string;
  value: ReactNode;
  sub?: string;
  trend?: string;
  trendUp?: boolean;
}

export default function StatCard({ label, value, sub, trend, trendUp = true }: StatCardProps) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-[0_16px_40px_rgba(15,23,42,0.08)]">
      <div className="flex items-center justify-between">
        <div className="text-sm text-muted">{label}</div>
        {trend ? (
          <span
            className={`text-xs px-2 py-1 rounded-full ${
              trendUp ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"
            }`}
          >
            {trend}
          </span>
        ) : null}
      </div>
      <div className="text-2xl font-semibold my-2">{value}</div>
      {sub ? <div className="text-xs text-muted">{sub}</div> : null}
    </div>
  );
}
