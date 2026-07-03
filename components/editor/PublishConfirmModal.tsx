"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Globe, FileText } from "lucide-react";

type Props = {
  open: boolean;
  saving: boolean;
  onClose: () => void;
  onConfirm: (published: boolean) => void;
};

export function PublishConfirmModal({ open, saving, onClose, onConfirm }: Props) {
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <motion.button
            type="button"
            aria-label="Close"
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
          />

          <motion.div
            className="relative w-full max-w-[420px] overflow-hidden rounded-3xl border border-white/[0.1] bg-[#141414] shadow-[0_30px_90px_rgba(0,0,0,0.65)]"
            initial={{ opacity: 0, y: 10, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.985 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
          >
            <div className="px-6 pt-6 pb-2">
              <h2 className="text-[17px] font-semibold text-white">Save article</h2>
              <p className="mt-1 text-[13px] text-neutral-400">
                Publish it now, or save it as a draft to finish later.
              </p>
            </div>

            <div className="flex flex-col gap-2 px-6 py-5">
              <button
                type="button"
                disabled={saving}
                onClick={() => onConfirm(true)}
                className="flex items-center gap-3 rounded-2xl border border-white/[0.08] bg-white/4 px-4 py-3 text-left transition-colors hover:bg-white/8 disabled:opacity-50"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
                  <Globe size={16} />
                </span>
                <span>
                  <span className="block text-[14px] font-medium text-white">Publish</span>
                  <span className="block text-[12px] text-neutral-500">Visible to readers immediately</span>
                </span>
              </button>

              <button
                type="button"
                disabled={saving}
                onClick={() => onConfirm(false)}
                className="flex items-center gap-3 rounded-2xl border border-white/[0.08] bg-white/2 px-4 py-3 text-left transition-colors hover:bg-white/6 disabled:opacity-50"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/8 text-neutral-300">
                  <FileText size={16} />
                </span>
                <span>
                  <span className="block text-[14px] font-medium text-white">Save as draft</span>
                  <span className="block text-[12px] text-neutral-500">Not publicly visible yet</span>
                </span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
