import { ReactNode } from "react";

type Props = {
  open: boolean;
  title: string;
  message?: ReactNode;
  confirmText?: string;
  cancelText?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

export function ConfirmModal({
  open,
  title,
  message,
  confirmText = "Confirmar",
  cancelText = "Cancelar",
  destructive,
  onConfirm,
  onCancel,
}: Props) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/70 backdrop-blur-sm p-6">
      <div className="admin-panel max-w-md w-full p-8 text-center">
        <h3 className="text-2xl font-bold text-white mb-3">{title}</h3>
        {message && <div className="text-white/70 mb-6">{message}</div>}
        <div className="flex gap-3 justify-center">
          <button
            onClick={onCancel}
            className="px-6 py-3 rounded-full bg-white/10 text-white font-semibold hover:bg-white/15"
          >
            {cancelText}
          </button>
          <button
            onClick={onConfirm}
            className={`px-6 py-3 rounded-full font-bold text-white ${
              destructive
                ? "bg-gradient-to-r from-red-600 to-red-500"
                : "st-cta"
            }`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
