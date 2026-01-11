import { useEffect, useMemo, useState } from "react";
import { fetchContainers, fetchOverview, type ContainerInfo, type Overview } from "../api";
import StatCard from "../components/StatCard";

export default function Dashboard() {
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

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold">Dashboard</h1>
          <p className="text-slate-500">Live signals from your Docker engine.</p>
        </div>
        <div className="text-xs bg-blue-50 text-blue-600 rounded-full px-3 py-1 border border-blue-100">
          Auto-refreshing every 5s
        </div>
      </div>
      {error ? <div className="text-red-500">{error}</div> : null}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <StatCard
          label="Containers"
          value={overview?.containers ?? "-"}
          sub={`${overview?.running ?? 0} running · ${overview?.stopped ?? 0} stopped`}
        />
        <StatCard label="Images" value={overview?.images ?? "-"} sub="Local images" />
        <StatCard label="Running" value={overview?.running ?? "-"} sub="Currently active" />
        <StatCard label="Alerts" value="0" sub="All clear" />
        <StatCard label="Updates" value="0" sub="Up to date" />
      </div>

      <section className="space-y-4">
        <div className="flex items-baseline justify-between">
          <h2 className="text-xl font-semibold">Running containers</h2>
          <span className="text-slate-500 text-sm">CPU and memory in real time</span>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {runningContainers.length === 0 ? (
            <div className="p-6 rounded-2xl border border-dashed border-slate-200 text-slate-500">
              No running containers found.
            </div>
          ) : (
            runningContainers.map((container) => (
              <div
                key={container.id}
                className="bg-white border border-slate-200 rounded-2xl p-5 shadow-[0_16px_40px_rgba(15,23,42,0.08)]"
              >
                <div className="text-lg font-semibold">{container.name}</div>
                <div className="text-xs text-slate-500">{container.image}</div>
                <div className="flex justify-between mt-4">
                  <div>
                    <div className="text-xs text-slate-500">CPU</div>
                    <div className="text-xl font-semibold">
                      {container.stats?.cpu_percent?.toFixed(1) ?? "0.0"}%
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500">Memory</div>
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
    </div>
  );
}
