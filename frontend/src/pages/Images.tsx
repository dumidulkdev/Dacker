import { useEffect, useState } from "react";
import {
  fetchImageDetails,
  fetchImages,
  removeImage,
  updateImage,
  type ImageInfo
} from "../api";
import Modal from "../components/Modal";

export default function Images() {
  const [images, setImages] = useState<ImageInfo[]>([]);
  const [selected, setSelected] = useState<ImageInfo | null>(null);
  const [details, setDetails] = useState<Record<string, unknown> | null>(null);
  const [error, setError] = useState<string | null>(null);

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
    try {
      const data = await fetchImageDetails(image.id);
      setDetails(data);
    } catch (err) {
      setDetails({ error: (err as Error).message });
    }
  };

  const handleUpdate = async (id: string) => {
    if (!window.confirm("Pull latest image update?")) {
      return;
    }
    await updateImage(id);
    loadImages();
  };

  const handleRemove = async (id: string) => {
    if (!window.confirm("Remove this image?")) {
      return;
    }
    await removeImage(id);
    loadImages();
  };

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
        {images.length === 0 ? (
          <div className="p-6 rounded-2xl border border-dashed border-slate-200 text-muted">
            No images found.
          </div>
        ) : (
          images.map((image) => (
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
          }}
        >
          <pre className="bg-slate-50 p-3 rounded-xl text-xs max-h-80 overflow-auto border border-slate-200">
            {JSON.stringify(details, null, 2)}
          </pre>
        </Modal>
      ) : null}
    </div>
  );
}
