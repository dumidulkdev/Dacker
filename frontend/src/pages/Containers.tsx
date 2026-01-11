import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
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
import ConfirmDialog from "../components/ConfirmDialog";

interface ContainersProps {
  searchQuery: string;
}

export default function Containers({ searchQuery }: ContainersProps) {
  const [containers, setContainers] = useState<ContainerInfo[]>([]);
  const [selected, setSelected] = useState<ContainerInfo | null>(null);
  const [details, setDetails] = useState<Record<string, unknown> | null>(null);
  const [logs, setLogs] = useState<string>("");
  const [showRaw, setShowRaw] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  const [actionLabel, setActionLabel] = useState<string | null>(null);
  const [confirmState, setConfirmState] = useState<{
    title: string;
    description: string;
    tone?: "default" | "danger";
    onConfirm: () => void;
  } | null>(null);

  const loadContainers = async () => {
    setIsLoading(true);
    try {
      const data = await fetchContainers();
      setContainers(data);
      setError(null);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadContainers();
  }, []);

  const openDetails = async (container: ContainerInfo) => {
    setSelected(container);
    setShowRaw(false);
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
    setActionLoadingId(id);
    setActionLabel(action);
    try {
      await containerAction(id, action);
      loadContainers();
      toast.success(`Container ${action}ed`);
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setActionLoadingId(null);
      setActionLabel(null);
    }
  };

  const handleUpdate = async (id: string) => {
    setConfirmState({
      title: "Update container",
      description: "Pull the latest image and restart this container?",
      onConfirm: async () => {
        setConfirmState(null);
        setActionLoadingId(id);
        setActionLabel("update");
        try {
          await updateContainer(id);
          loadContainers();
          toast.success("Container updated");
        } catch (err) {
          toast.error((err as Error).message);
        } finally {
          setActionLoadingId(null);
          setActionLabel(null);
        }
      }
    });
  };

  const handleRemove = async (id: string) => {
    setConfirmState({
      title: "Remove container",
      description: "Remove this container and delete its writable layer?",
      tone: "danger",
      onConfirm: async () => {
        setConfirmState(null);
        setActionLoadingId(id);
        setActionLabel("delete");
        try {
          await removeContainer(id);
          loadContainers();
          toast.success("Container removed");
        } catch (err) {
          toast.error((err as Error).message);
        } finally {
          setActionLoadingId(null);
          setActionLabel(null);
        }
      }
    });
  };

  const filteredContainers = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) {
      return containers;
    }
    return containers.filter((container) => {
      const haystack = `${container.name} ${container.image} ${container.status}`.toLowerCase();
      return haystack.includes(query);
    });
  }, [containers, searchQuery]);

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
      <div className="relative">
        {isLoading ? (
          <div className="absolute inset-0 z-10 flex items-center justify-center rounded-2xl bg-white/70 backdrop-blur-sm border border-slate-200">
            <div className="flex items-center gap-3 text-sm text-muted">
              <span className="h-5 w-5 rounded-full border-2 border-brand border-t-transparent animate-spin" />
              Loading containers...
            </div>
          </div>
        ) : null}
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filteredContainers.length === 0 ? (
          <div className="p-6 rounded-2xl border border-dashed border-slate-200 text-muted">
            No containers found.
          </div>
        ) : (
          filteredContainers.map((container) => (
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
                  disabled={actionLoadingId === container.id}
                >
                  {actionLoadingId === container.id && actionLabel === "start" ? "Starting..." : "Start"}
                </button>
                <button
                  className="px-3 py-1 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-sm"
                  onClick={() => handleAction(container.id, "stop")}
                  disabled={actionLoadingId === container.id}
                >
                  {actionLoadingId === container.id && actionLabel === "stop" ? "Stopping..." : "Stop"}
                </button>
                <button
                  className="px-3 py-1 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-sm"
                  onClick={() => handleAction(container.id, "restart")}
                  disabled={actionLoadingId === container.id}
                >
                  {actionLoadingId === container.id && actionLabel === "restart"
                    ? "Restarting..."
                    : "Restart"}
                </button>
                <button
                  className="px-3 py-1 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-sm"
                  onClick={() => handleUpdate(container.id)}
                  disabled={actionLoadingId === container.id}
                >
                  {actionLoadingId === container.id && actionLabel === "update" ? "Updating..." : "Update"}
                </button>
                <button
                  className="px-3 py-1 rounded-lg bg-rose-50 text-rose-600 border border-rose-200 text-sm"
                  onClick={() => handleRemove(container.id)}
                  disabled={actionLoadingId === container.id}
                >
                  {actionLoadingId === container.id && actionLabel === "delete" ? "Deleting..." : "Delete"}
                </button>
              </div>
            </div>
          ))
        )}
        </div>
      </div>
      {selected ? (
        <Modal
          title={`Container details: ${selected.name}`}
          onClose={() => {
            setSelected(null);
            setDetails(null);
            setLogs("");
            setShowRaw(false);
          }}
        >
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="space-y-4">
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
                <div className="text-sm font-semibold mb-3">Summary</div>
                <div className="space-y-2 text-sm text-muted">
                  <div className="flex items-center justify-between">
                    <span>Status</span>
                    <span className="text-ink capitalize">{selected.status}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Image</span>
                    <span className="text-ink">{selected.image}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Created</span>
                    <span className="text-ink">
                      {details && typeof details.Created === "string"
                        ? new Date(details.Created).toLocaleString()
                        : "—"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Container ID</span>
                    <span className="text-ink">{selected.id.slice(0, 12)}</span>
                  </div>
                </div>
              </div>
              <div className="bg-white border border-slate-200 rounded-2xl p-4">
                <div className="text-sm font-semibold mb-3">Runtime</div>
                <div className="space-y-2 text-sm text-muted">
                  <div className="flex items-center justify-between">
                    <span>State</span>
                    <span className="text-ink capitalize">
                      {details && typeof details.State === "object"
                        ? String((details.State as { Status?: string }).Status ?? "—")
                        : "—"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Started</span>
                    <span className="text-ink">
                      {details && typeof details.State === "object" &&
                      typeof (details.State as { StartedAt?: string }).StartedAt === "string"
                        ? new Date(
                            (details.State as { StartedAt?: string }).StartedAt as string
                          ).toLocaleString()
                        : "—"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Restart Count</span>
                    <span className="text-ink">
                      {details && typeof details.RestartCount === "number"
                        ? details.RestartCount
                        : "—"}
                    </span>
                  </div>
                </div>
              </div>
              <div className="bg-white border border-slate-200 rounded-2xl p-4">
                <div className="text-sm font-semibold mb-3">Ports</div>
                <div className="space-y-2 text-sm text-muted">
                  {details &&
                  typeof details.NetworkSettings === "object" &&
                  typeof (details.NetworkSettings as { Ports?: Record<string, unknown> }).Ports ===
                    "object" ? (
                    Object.entries(
                      (details.NetworkSettings as { Ports?: Record<string, unknown> }).Ports ?? {}
                    ).map(([key, value]) => (
                      <div key={key} className="flex items-center justify-between">
                        <span>{key}</span>
                        <span className="text-ink">
                          {value ? JSON.stringify(value) : "—"}
                        </span>
                      </div>
                    ))
                  ) : (
                    <span className="text-muted text-xs">No exposed ports</span>
                  )}
                </div>
              </div>
              <div className="bg-white border border-slate-200 rounded-2xl p-4">
                <div className="text-sm font-semibold mb-3">Environment</div>
                <div className="space-y-1 text-xs text-muted max-h-40 overflow-auto">
                  {details &&
                  typeof details.Config === "object" &&
                  Array.isArray((details.Config as { Env?: string[] }).Env) ? (
                    (details.Config as { Env: string[] }).Env.map((item) => (
                      <div key={item} className="flex items-start justify-between gap-4">
                        <span className="truncate">{item.split("=")[0]}</span>
                        <span className="text-ink truncate">
                          {item.split("=").slice(1).join("=") || "—"}
                        </span>
                      </div>
                    ))
                  ) : (
                    <span className="text-muted text-xs">No environment variables</span>
                  )}
                </div>
              </div>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-4">
              <div className="text-sm font-semibold mb-3">Logs</div>
              <pre className="bg-slate-50 p-3 rounded-xl text-xs max-h-[28rem] overflow-auto border border-slate-200">
                {logs || "No logs"}
              </pre>
            </div>
          </div>
          <div className="flex justify-end">
            <button
              className="text-sm text-muted border border-slate-200 px-3 py-1.5 rounded-lg hover:bg-slate-50"
              onClick={() => setShowRaw((prev) => !prev)}
            >
              {showRaw ? "Hide raw JSON" : "View raw JSON"}
            </button>
          </div>
          {showRaw ? (
            <pre className="bg-slate-50 p-3 rounded-xl text-xs max-h-80 overflow-auto border border-slate-200">
              {JSON.stringify(details, null, 2)}
            </pre>
          ) : null}
        </Modal>
      ) : null}
      {confirmState ? (
        <ConfirmDialog
          title={confirmState.title}
          description={confirmState.description}
          tone={confirmState.tone}
          confirmText={confirmState.tone === "danger" ? "Remove" : "Confirm"}
          onCancel={() => setConfirmState(null)}
          onConfirm={confirmState.onConfirm}
        />
      ) : null}
    </div>
  );
}
