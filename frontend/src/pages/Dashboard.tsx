import { useEffect, useMemo, useState } from "react";
import { fetchContainers, fetchOverview, type ContainerInfo, type Overview } from "../api";
import StatCard from "../components/StatCard";

interface DashboardProps {
  searchQuery: string;
}

export default function Dashboard({ searchQuery }: DashboardProps) {
  const [overview, setOverview] = useState<Overview | null>(null);
  const [containers, setContainers] = useState<ContainerInfo[]>([]);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    try {
      const [overviewData, containerData] = await Promise.all([
        fetchOverview(),
        fetchContainers()
      ]);
      setOverview(overviewData);
      setContainers(containerData);
      setError(null);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  useEffect(() => {
    loadData();
    const timer = setInterval(loadData, 5000);
    return () => clearInterval(timer);
  }, []);

  const runningContainers = useMemo(
    () => containers.filter((container) => container.status === "running"),
    [containers]
  );

  const filteredRunning = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) {
      return runningContainers;
    }
    return runningContainers.filter((container) => {
      const haystack = `${container.name} ${container.image} ${container.status}`.toLowerCase();
      return haystack.includes(query);
    });
  }, [runningContainers, searchQuery]);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Dashboard</h1>
          <p className="text-muted">Live signals from your Docker engine.</p>
        </div>
        <div className="text-xs bg-brandSoft text-brand rounded-full px-3 py-1 border border-brand/10">
          Auto-refreshing every 5s
        </div>
      </div>
      {error ? <div className="text-rose-500">{error}</div> : null}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Containers"
          value={overview?.containers ?? "-"}
          sub={`${overview?.running ?? 0} running · ${overview?.stopped ?? 0} stopped`}
          trend="+2.4%"
          trendUp
        />
        <StatCard
          label="Total Images"
          value={overview?.images ?? "-"}
          sub="Local images"
          trend="+1.1%"
          trendUp
        />
        <StatCard
          label="Running"
          value={overview?.running ?? "-"}
          sub="Currently active"
          trend="+0.6%"
          trendUp
        />
        <StatCard label="Alerts" value="0" sub="All clear" trend="0%" trendUp />
      </div>

      <section className="grid gap-6 xl:grid-cols-[2fr_1fr]">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-[0_16px_40px_rgba(15,23,42,0.08)]">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-semibold">Container Performance</h2>
              <p className="text-muted text-sm">CPU peaks across running containers</p>
            </div>
            <div className="text-xs text-muted bg-slate-100 px-3 py-1 rounded-full">
              Last 24h
            </div>
          </div>
          <div className="h-40 bg-gradient-to-b from-brand/10 to-transparent rounded-xl border border-slate-100 flex items-end gap-3 px-4 pb-4">
            {[32, 54, 40, 68, 52, 71, 61, 48].map((value, index) => (
              <div key={index} className="flex-1 flex flex-col items-center gap-2">
                <div
                  className="w-full rounded-full bg-brand/40"
                  style={{ height: `${value}px` }}
                />
                <span className="text-[10px] text-muted">{index + 1}h</span>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-[0_16px_40px_rgba(15,23,42,0.08)]">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-semibold">Resource Split</h2>
              <p className="text-muted text-sm">CPU vs memory usage</p>
            </div>
          </div>
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between text-xs text-muted mb-2">
                <span>CPU</span>
                <span>{runningContainers.length} containers</span>
              </div>
              <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                <div className="h-full bg-brand" style={{ width: "62%" }} />
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between text-xs text-muted mb-2">
                <span>Memory</span>
                <span>{overview?.running ?? 0} running</span>
              </div>
              <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                <div className="h-full bg-[#23C9A6]" style={{ width: "48%" }} />
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between text-xs text-muted mb-2">
                <span>Network</span>
                <span>Live</span>
              </div>
              <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                <div className="h-full bg-[#F9A826]" style={{ width: "36%" }} />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-baseline justify-between">
          <h2 className="text-lg font-semibold">Running containers</h2>
          <span className="text-muted text-sm">CPU and memory in real time</span>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredRunning.length === 0 ? (
            <div className="p-6 rounded-2xl border border-dashed border-slate-200 text-muted">
              No running containers found.
            </div>
          ) : (
            filteredRunning.map((container) => (
              <div
                key={container.id}
                className="bg-white border border-slate-200 rounded-2xl p-5 shadow-[0_16px_40px_rgba(15,23,42,0.08)]"
              >
                <div className="text-lg font-semibold">{container.name}</div>
                <div className="text-xs text-muted">{container.image}</div>
                <div className="flex justify-between mt-4">
                  <div>
                    <div className="text-xs text-muted">CPU</div>
                    <div className="text-xl font-semibold">
                      {container.stats?.cpu_percent?.toFixed(1) ?? "0.0"}%
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-muted">Memory</div>
                    <div className="text-xl font-semibold">
                      {container.stats?.mem_percent?.toFixed(1) ?? "0.0"}%
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
      <div className="pt-6 text-center text-xs text-muted">
        Made by{" "}
        <a
          href="https://linktr.ee/dumidulk.dev"
          target="_blank"
          rel="noreferrer"
          className="text-brand hover:underline"
        >
          dumidulkdev
        </a>
      </div>
    </div>
  );
}
