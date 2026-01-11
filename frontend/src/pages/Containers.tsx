import { useEffect, useState } from "react";
import {
  containerAction,
  fetchContainerDetails,
  fetchContainerLogs,
  fetchContainers,
  removeContainer,
  updateContainer,
  type ContainerInfo
} from "../api";
import Modal from "../components/Modal";

export default function Containers() {
  const [containers, setContainers] = useState<ContainerInfo[]>([]);
  const [selected, setSelected] = useState<ContainerInfo | null>(null);
  const [details, setDetails] = useState<Record<string, unknown> | null>(null);
  const [logs, setLogs] = useState<string>("");
  const [error, setError] = useState<string | null>(null);

  const loadContainers = async () => {
    try {
      const data = await fetchContainers();
      setContainers(data);
      setError(null);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  useEffect(() => {
    loadContainers();
  }, []);

  const openDetails = async (container: ContainerInfo) => {
    setSelected(container);
    try {
      const [detailData, logData] = await Promise.all([
        fetchContainerDetails(container.id),
        fetchContainerLogs(container.id)
      ]);
      setDetails(detailData);
      setLogs(logData.logs);
    } catch (err) {
      setDetails({ error: (err as Error).message });
      setLogs("");
    }
  };

  const handleAction = async (id: string, action: "start" | "stop" | "restart") => {
    await containerAction(id, action);
    loadContainers();
  };

  const handleUpdate = async (id: string) => {
    if (!window.confirm("Pull latest image and restart container?")) {
      return;
    }
    await updateContainer(id);
    loadContainers();
  };

  const handleRemove = async (id: string) => {
    if (!window.confirm("Remove this container?")) {
      return;
    }
    await removeContainer(id);
    loadContainers();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold">Containers</h1>
          <p className="text-muted">Manage lifecycle and inspect runtime stats.</p>
        </div>
        <button
          className="px-4 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-sm"
          onClick={loadContainers}
        >
          Refresh
        </button>
      </div>
      {error ? <div className="text-rose-500">{error}</div> : null}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {containers.length === 0 ? (
          <div className="p-6 rounded-2xl border border-dashed border-slate-200 text-muted">
            No containers found.
          </div>
        ) : (
          containers.map((container) => (
            <div
              key={container.id}
              className="bg-white border border-slate-200 rounded-2xl p-5 shadow-[0_16px_40px_rgba(15,23,42,0.08)] cursor-pointer"
              onClick={() => openDetails(container)}
            >
              <div className="text-lg font-semibold">{container.name}</div>
              <div className="text-xs text-muted">{container.image}</div>
              <div className="flex flex-wrap gap-2 my-3">
                <span
                  className={`text-xs px-3 py-1 rounded-full ${
                    container.status === "running"
                      ? "bg-emerald-50 text-emerald-600 border border-emerald-100"
                      : "bg-rose-50 text-rose-600 border border-rose-200"
                  }`}
                >
                  {container.status}
                </span>
                <span className="text-xs px-3 py-1 rounded-full bg-brandSoft text-brand border border-brand/10">
                  CPU {container.stats?.cpu_percent?.toFixed(1) ?? "0.0"}%
                </span>
                <span className="text-xs px-3 py-1 rounded-full bg-slate-50 text-muted border border-slate-200">
                  MEM {container.stats?.mem_percent?.toFixed(1) ?? "0.0"}%
                </span>
              </div>
              <div className="flex flex-wrap gap-2" onClick={(event) => event.stopPropagation()}>
                <button
                  className="px-3 py-1 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-sm"
                  onClick={() => handleAction(container.id, "start")}
                >
                  Start
                </button>
                <button
                  className="px-3 py-1 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-sm"
                  onClick={() => handleAction(container.id, "stop")}
                >
                  Stop
                </button>
                <button
                  className="px-3 py-1 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-sm"
                  onClick={() => handleAction(container.id, "restart")}
                >
                  Restart
                </button>
                <button
                  className="px-3 py-1 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-sm"
                  onClick={() => handleUpdate(container.id)}
                >
                  Update
                </button>
                <button
                  className="px-3 py-1 rounded-lg bg-rose-50 text-rose-600 border border-rose-200 text-sm"
                  onClick={() => handleRemove(container.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
      {selected ? (
        <Modal
          title={`Container details: ${selected.name}`}
          onClose={() => {
            setSelected(null);
            setDetails(null);
            setLogs("");
          }}
        >
          <div className="grid gap-4 lg:grid-cols-2">
            <div>
              <h4 className="font-semibold mb-2">Details</h4>
              <pre className="bg-slate-50 p-3 rounded-xl text-xs max-h-80 overflow-auto border border-slate-200">
                {JSON.stringify(details, null, 2)}
              </pre>
            </div>
            <div>
              <h4 className="font-semibold mb-2">Logs</h4>
              <pre className="bg-slate-50 p-3 rounded-xl text-xs max-h-80 overflow-auto border border-slate-200">
                {logs || "No logs"}
              </pre>
            </div>
          </div>
        </Modal>
      ) : null}
    </div>
  );
}
