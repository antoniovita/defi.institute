"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Eye } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAdminGuard } from "@/lib/useAdminGuard";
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

export default function ArticleEditorPage() {
  const guard = useAdminGuard();
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const isNew = params.id === "new";

  const [form, setForm] = useState<FormState>(EMPTY);
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const editorRef = useRef<ArticleEditorHandle>(null);

  useEffect(() => {
    if (isNew) return;
    fetch(`/api/articles?id=${encodeURIComponent(params.id)}&locale=pt`, { credentials: "include" })
      .then(async (r) => {
        if (!r.ok) return;
        const d = await r.json() as FormState & { id: string };
        setForm({ title: d.title, tag: d.tag, cover: d.cover, content: d.content, published: d.published });
      })
      .finally(() => setLoading(false));
  }, [isNew, params.id]);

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
      const body = { ...form, published };
      const res = await fetch("/api/articles", {
        method: isNew ? "POST" : "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(isNew ? { ...body, locale: "pt" } : { id: params.id, ...body, locale: "pt" }),
      });
      if (!res.ok) { const e = await res.json() as { error?: string }; setError(e.error ?? "Error saving"); setConfirmOpen(false); return; }
      router.push("/console/articles");
    } finally {
      setSaving(false);
    }
  };

  if (guard === "checking" || loading) {
    return (
      <main className="flex-1 bg-[#0f0f0f] text-white">
        <div className="mx-auto max-w-5xl px-6 pt-10">
          <div className="animate-pulse space-y-4">
            <div className="h-6 w-48 rounded-full bg-white/6" />
            <div className="h-10 w-full rounded-xl bg-white/4" />
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 bg-[#0f0f0f] text-white">
      <div className="mx-auto max-w-5xl px-6 pt-10 pb-20">

        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/6 pb-6">
          <div>
            <div className="flex items-center gap-2 text-[11px] text-neutral-500">
              <Link href="/console" className="hover:text-white transition-colors">Console</Link>
              <span>/</span>
              <Link href="/console/articles" className="hover:text-white transition-colors">Articles</Link>
              <span>/</span>
              <span className="text-neutral-300">{isNew ? "New" : "Edit"}</span>
            </div>
            <h1 className="mt-1 text-[24px] font-semibold tracking-tight">{isNew ? "New article" : "Edit article"}</h1>
          </div>
          <div className="flex items-center gap-2">
            {!isNew && (
              <Link
                href={`/research/${params.id}`}
                target="_blank"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.07] bg-white/2 px-3 py-1.5 text-[12px] text-neutral-400 transition-colors hover:text-white"
              >
                <Eye size={12} /> Preview
              </Link>
            )}
            <button
              type="button"
              onClick={openConfirm}
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-[13px] font-medium text-black transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {saving ? "Saving…" : "Save"}
            </button>
          </div>
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-red-500/25 bg-red-500/10 px-4 py-3 text-[13px] text-red-300">
            {error}
          </div>
        )}

        <div className="mt-8 space-y-6">
          {/* Title */}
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

          {/* Tags */}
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

          {/* Cover image */}
          <CoverImageDrop value={form.cover} onChange={(v) => set("cover", v)} />

          {/* Content */}
          <div>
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
