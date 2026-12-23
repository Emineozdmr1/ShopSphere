"use client";

import { useEffect } from "react";

type ToastProps = {
  message: string;
  onClose: () => void;
};

export default function Toast({ message, onClose }: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 3500);

    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className="fixed right-5 top-5 z-[100] w-[calc(100%-40px)] max-w-sm animate-in slide-in-from-top-4 fade-in duration-300">
      <div className="flex items-start gap-3 rounded-2xl border border-green-100 bg-white p-4 shadow-xl">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-green-100 text-lg text-green-700">
          ✓
        </div>

        <div className="flex-1">
          <p className="font-semibold text-[#252525]">
            İşlem başarılı
          </p>

          <p className="mt-1 text-sm text-gray-500">
            {message}
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Bildirimi kapat"
          className="text-lg text-gray-400 transition hover:text-gray-700"
        >
          ×
        </button>
      </div>
    </div>
  );
}