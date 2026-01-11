import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import {
  fetchImageDetails,
  fetchImages,
  removeImage,
  updateImage,
  type ImageInfo
} from "../api";
import Modal from "../components/Modal";
import ConfirmDialog from "../components/ConfirmDialog";

interface ImagesProps {
  searchQuery: string;
}

export default function Images({ searchQuery }: ImagesProps) {
  const [images, setImages] = useState<ImageInfo[]>([]);
  const [selected, setSelected] = useState<ImageInfo | null>(null);
  const [details, setDetails] = useState<Record<string, unknown> | null>(null);
  const [showRaw, setShowRaw] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmState, setConfirmState] = useState<{
    title: string;
    description: string;
    tone?: "default" | "danger";
    onConfirm: () => void;
  } | null>(null);

  const loadImages = async () => {
    try {
      const data = await fetchImages();
      setImages(data);
      setError(null);
    } catch (err) {
      setError((err as Error).message);
    }
  };

  useEffect(() => {
    loadImages();
  }, []);

  const openDetails = async (image: ImageInfo) => {
    setSelected(image);
    setShowRaw(false);
    try {
      const data = await fetchImageDetails(image.id);
      setDetails(data);
    } catch (err) {
      setDetails({ error: (err as Error).message });
    }
  };

  const handleUpdate = async (id: string) => {
    setConfirmState({
      title: "Update image",
      description: "Pull the latest version of this image?",
      onConfirm: async () => {
        setConfirmState(null);
        try {
          await updateImage(id);
          loadImages();
          toast.success("Image updated");
        } catch (err) {
          toast.error((err as Error).message);
        }
      }
    });
  };

  const handleRemove = async (id: string) => {
    setConfirmState({
      title: "Remove image",
      description: "Remove this image from the host?",
      tone: "danger",
      onConfirm: async () => {
        setConfirmState(null);
        try {
          await removeImage(id);
          loadImages();
          toast.success("Image removed");
        } catch (err) {
          toast.error((err as Error).message);
        }
      }
    });
  };

  const filteredImages = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) {
      return images;
    }
    return images.filter((image) => {
      const tagText = image.tags.join(" ");
      const haystack = `${image.id} ${image.short_id} ${tagText}`.toLowerCase();
      return haystack.includes(query);
    });
  }, [images, searchQuery]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold">Images</h1>
          <p className="text-muted">Browse local images and inspect metadata.</p>
        </div>
        <button
          className="px-4 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-sm"
          onClick={loadImages}
        >
          Refresh
        </button>
      </div>
      {error ? <div className="text-rose-500">{error}</div> : null}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filteredImages.length === 0 ? (
          <div className="p-6 rounded-2xl border border-dashed border-slate-200 text-muted">
            No images found.
          </div>
        ) : (
          filteredImages.map((image) => (
            <div
              key={image.id}
              className="bg-white border border-slate-200 rounded-2xl p-5 shadow-[0_16px_40px_rgba(15,23,42,0.08)] cursor-pointer"
              onClick={() => openDetails(image)}
            >
              <div className="text-lg font-semibold">{image.tags[0] ?? image.short_id}</div>
              <div className="text-xs text-muted">{image.id.slice(0, 18)}</div>
              <div className="flex flex-wrap gap-2 my-3">
                <span className="text-xs px-3 py-1 rounded-full bg-brandSoft text-brand border border-brand/10">
                  {image.tags.length} tags
                </span>
                <span className="text-xs px-3 py-1 rounded-full bg-slate-50 text-muted border border-slate-200">
                  {Math.round(image.size / 1024 / 1024)} MB
                </span>
              </div>
              <div className="flex flex-wrap gap-2" onClick={(event) => event.stopPropagation()}>
                <button
                  className="px-3 py-1 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-sm"
                  onClick={() => handleUpdate(image.id)}
                >
                  Update
                </button>
                <button
                  className="px-3 py-1 rounded-lg bg-rose-50 text-rose-600 border border-rose-200 text-sm"
                  onClick={() => handleRemove(image.id)}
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
          title={`Image details: ${selected.tags[0] ?? selected.short_id}`}
          onClose={() => {
            setSelected(null);
            setDetails(null);
            setShowRaw(false);
          }}
        >
          <div className="grid gap-4 md:grid-cols-2">
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
              <div className="text-sm font-semibold mb-3">Summary</div>
              <div className="space-y-2 text-sm text-muted">
                <div className="flex items-center justify-between">
                  <span>Image ID</span>
                  <span className="text-ink">{selected.short_id}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Size</span>
                  <span className="text-ink">
                    {Math.round(selected.size / 1024 / 1024)} MB
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Tags</span>
                  <span className="text-ink">{selected.tags.length}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Created</span>
                  <span className="text-ink">
                    {details && typeof details.Created === "string"
                      ? new Date(details.Created).toLocaleString()
                      : "—"}
                  </span>
                </div>
              </div>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-4">
              <div className="text-sm font-semibold mb-3">Metadata</div>
              <div className="space-y-3 text-sm">
                <div>
                  <div className="text-muted text-xs mb-1">Tags</div>
                  <div className="flex flex-wrap gap-2">
                    {selected.tags.length === 0 ? (
                      <span className="text-muted text-xs">No tags</span>
                    ) : (
                      selected.tags.map((tag) => (
                        <span
                          key={tag}
                          className="text-xs px-2.5 py-1 rounded-full bg-brandSoft text-brand border border-brand/10"
                        >
                          {tag}
                        </span>
                      ))
                    )}
                  </div>
                </div>
                <div>
                  <div className="text-muted text-xs mb-1">Platform</div>
                  <div className="text-ink">
                    {details && typeof details.Os === "string" ? details.Os : "—"} ·{" "}
                    {details && typeof details.Architecture === "string"
                      ? details.Architecture
                      : "—"}
                  </div>
                </div>
                <div>
                  <div className="text-muted text-xs mb-1">Labels</div>
                  <div className="space-y-1 text-sm">
                    {details &&
                    typeof details === "object" &&
                    typeof (details as { Config?: { Labels?: Record<string, string> } }).Config
                      ?.Labels === "object" ? (
                      Object.entries(
                        (details as { Config: { Labels: Record<string, string> } }).Config
                          .Labels
                      ).map(([key, value]) => (
                        <div key={key} className="flex items-center justify-between">
                          <span className="text-muted">{key}</span>
                          <span className="text-ink">{value}</span>
                        </div>
                      ))
                    ) : (
                      <span className="text-muted text-xs">No labels</span>
                    )}
                  </div>
                </div>
              </div>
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
