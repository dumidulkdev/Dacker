import Modal from "./Modal";

interface ConfirmDialogProps {
  title: string;
  description: string;
  confirmText?: string;
  cancelText?: string;
  tone?: "default" | "danger";
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmDialog({
  title,
  description,
  confirmText = "Confirm",
  cancelText = "Cancel",
  tone = "default",
  onConfirm,
  onCancel
}: ConfirmDialogProps) {
  return (
    <Modal title={title} onClose={onCancel}>
      <p className="text-sm text-muted">{description}</p>
      <div className="flex justify-end gap-3">
        <button
          className="px-4 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-sm"
          onClick={onCancel}
        >
          {cancelText}
        </button>
        <button
          className={`px-4 py-2 rounded-xl text-sm font-semibold text-white transition ${
            tone === "danger" ? "bg-rose-600 hover:bg-rose-700" : "bg-brand hover:bg-[#5b4ee6]"
          }`}
          onClick={onConfirm}
        >
          {confirmText}
        </button>
      </div>
    </Modal>
  );
}
