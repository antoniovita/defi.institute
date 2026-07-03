"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { Btn } from "@/components/ui/Btn";
import { ArticleEditor, type ArticleEditorHandle } from "@/components/editor/ArticleEditor";
import { CoverImageDrop } from "@/components/editor/CoverImageDrop";
import { PublishConfirmModal } from "@/components/editor/PublishConfirmModal";

type FormState = {
  title: string;
  tag: string;
  cover: string;
  content: string;
  published: boolean;
};

const EMPTY: FormState = { title: "", tag: "", cover: "", content: "", published: false };

const TAGS = ["Risk", "Protocol", "Market", "Security", "Research", "Tutorial", "Ecosystem"];

export function CreateArticleClient() {
  const router = useRouter();
  const [form, setForm] = useState<FormState>(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const editorRef = useRef<ArticleEditorHandle>(null);

  const set = <K extends keyof FormState>(key: K, val: FormState[K]) =>
    setForm((f) => ({ ...f, [key]: val }));

  const openConfirm = () => {
    setError(null);
    if (!form.title.trim()) { setError("Title is required"); return; }
    if (!form.content.trim()) { setError("Content is required"); return; }
    setConfirmOpen(true);
  };

  const save = async (published: boolean) => {
    setSaving(true);
    try {
      const res = await fetch("/api/articles", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, published, locale: "pt" }),
      });
      if (!res.ok) { const e = await res.json() as { error?: string }; setError(e.error ?? "Error saving"); setConfirmOpen(false); return; }
      router.push("/research");
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="flex-1 bg-[#0f0f0f] text-white">
      <div className="mx-auto max-w-5xl px-6 pt-10 pb-20">
        <Btn href="/research" variant="ghost" size="sm" className="-ml-2">
          <ArrowLeft size={14} /> Go back
        </Btn>

        <div className="mt-4 flex items-center justify-between pb-6">
          <div className="flex flex-wrap gap-1.5">
            {TAGS.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => set("tag", t)}
                className={cn(
                  "rounded-full border px-3 py-1 text-[12px] transition-colors",
                  form.tag === t
                    ? "border-white/20 bg-white/10 text-white"
                    : "border-white/[0.07] bg-white/2 text-neutral-500 hover:text-white"
                )}
              >
                {t}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={openConfirm}
            disabled={saving}
            className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-[13px] font-medium text-black transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {saving ? "Saving…" : "Save"}
          </button>
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-red-500/25 bg-red-500/10 px-4 py-3 text-[13px] text-red-300">
            {error}
          </div>
        )}

        <div className="mt-2 space-y-6">
          <CoverImageDrop value={form.cover} onChange={(v) => set("cover", v)} />

          <input
            value={form.title}
            onChange={(e) => set("title", e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") { e.preventDefault(); editorRef.current?.focus(); }
            }}
            placeholder="Article title…"
            className="w-full bg-transparent text-[34px] font-semibold tracking-tight text-white placeholder:text-neutral-700 outline-none"
            style={{ fontFamily: '"Georgia Pro", Georgia, serif' }}
          />
          <div className="-mt-4">
            <ArticleEditor
              ref={editorRef}
              initialMarkdown={form.content}
              onChange={(md) => set("content", md)}
              placeholder="Type '/' for commands…"
            />
          </div>
        </div>
      </div>

      <PublishConfirmModal
        open={confirmOpen}
        saving={saving}
        onClose={() => setConfirmOpen(false)}
        onConfirm={save}
      />
    </main>
  );
}
