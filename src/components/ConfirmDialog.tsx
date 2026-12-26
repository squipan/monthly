interface Props {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  destructive = false,
  onConfirm,
  onCancel,
}: Props) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/25 backdrop-blur-sm p-4"
      onClick={onCancel}
    >
      <div
        className="animate-sheet-up w-full max-w-xs rounded-3xl bg-paper border border-line p-5 shadow-2xl space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="space-y-1 text-center">
          <h3 className="text-base font-semibold text-ink">{title}</h3>
          <p className="text-xs leading-relaxed text-ink-soft">{message}</p>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="py-2.5 rounded-2xl bg-cream-deep text-ink text-sm font-medium cursor-pointer hover:opacity-90 transition"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`py-2.5 rounded-2xl text-white text-sm font-semibold cursor-pointer hover:opacity-90 transition ${
              destructive ? 'bg-rose' : 'bg-sage'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
