import { ReactNode } from "react";

interface ModalProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
}

export default function Modal({ title, onClose, children }: ModalProps) {
  return (
    <div
      className="fixed inset-0 bg-slate-900/30 flex items-center justify-center p-4 z-20"
      onClick={onClose}
    >
      <div
        className="bg-white border border-slate-200 rounded-2xl p-6 w-[min(900px,95vw)] max-h-[90vh] overflow-auto shadow-[0_18px_50px_rgba(15,23,42,0.15)]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">{title}</h3>
        </div>
        <div className="grid gap-4">{children}</div>
      </div>
    </div>
  );
}
