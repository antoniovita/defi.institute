"use client";

import { useEffect, useState } from "react";
import type { Editor } from "@tiptap/react";
import {
  GripVertical, Heading1, Heading2, Heading3, Bold, Italic, Code, Link as LinkIcon,
  Quote, List, ListOrdered, Minus, type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { isSafeUrl } from "@/lib/safeUrl";

type LineMenuItem = {
  title: string;
  icon: LucideIcon;
  isActive: (editor: Editor) => boolean;
  run: (editor: Editor, pos: number) => void;
};

const setLink = (editor: Editor) => {
  const prev = editor.getAttributes("link").href as string | undefined;
  const url = window.prompt("URL", prev ?? "");
  if (url === null) return;
  if (url === "") { editor.chain().focus().unsetLink().run(); return; }
  if (!isSafeUrl(url)) { window.alert("Only http(s) links are allowed."); return; }
  editor.chain().focus().setLink({ href: url }).run();
};

const LINE_MENU_ITEMS: LineMenuItem[] = [
  {
    title: "Heading 1", icon: Heading1,
    isActive: (e) => e.isActive("heading", { level: 1 }),
    run: (e, pos) => e.chain().focus().setNodeSelection(pos).toggleHeading({ level: 1 }).run(),
  },
  {
    title: "Heading 2", icon: Heading2,
    isActive: (e) => e.isActive("heading", { level: 2 }),
    run: (e, pos) => e.chain().focus().setNodeSelection(pos).toggleHeading({ level: 2 }).run(),
  },
  {
    title: "Heading 3", icon: Heading3,
    isActive: (e) => e.isActive("heading", { level: 3 }),
    run: (e, pos) => e.chain().focus().setNodeSelection(pos).toggleHeading({ level: 3 }).run(),
  },
  {
    title: "Bold", icon: Bold,
    isActive: (e) => e.isActive("bold"),
    run: (e, pos) => e.chain().focus().setNodeSelection(pos).toggleBold().run(),
  },
  {
    title: "Italic", icon: Italic,
    isActive: (e) => e.isActive("italic"),
    run: (e, pos) => e.chain().focus().setNodeSelection(pos).toggleItalic().run(),
  },
  {
    title: "Code", icon: Code,
    isActive: (e) => e.isActive("code"),
    run: (e, pos) => e.chain().focus().setNodeSelection(pos).toggleCode().run(),
  },
  {
    title: "Link", icon: LinkIcon,
    isActive: (e) => e.isActive("link"),
    run: (e, pos) => { e.chain().focus().setNodeSelection(pos).run(); setLink(e); },
  },
  {
    title: "Quote", icon: Quote,
    isActive: (e) => e.isActive("blockquote"),
    run: (e, pos) => e.chain().focus().setNodeSelection(pos).toggleBlockquote().run(),
  },
  {
    title: "Bulleted list", icon: List,
    isActive: (e) => e.isActive("bulletList"),
    run: (e, pos) => e.chain().focus().setNodeSelection(pos).toggleBulletList().run(),
  },
  {
    title: "Numbered list", icon: ListOrdered,
    isActive: (e) => e.isActive("orderedList"),
    run: (e, pos) => e.chain().focus().setNodeSelection(pos).toggleOrderedList().run(),
  },
  {
    title: "Divider", icon: Minus,
    isActive: () => false,
    run: (e, pos) => e.chain().focus().setNodeSelection(pos).setHorizontalRule().run(),
  },
];

// Position of the top-level block that owns the cursor, regardless of
// whether any text is selected — a caret with no selection still lives
// inside a block, and the handle should track that block.
function currentBlockPos(editor: Editor): number | null {
  const { $from } = editor.state.selection;
  if ($from.depth === 0) return null;
  return $from.before(1);
}

type Rect = { top: number; left: number; height: number };

export function LineHandle({ editor, container }: { editor: Editor; container: HTMLDivElement | null }) {
  const [pos, setPos] = useState<number | null>(null);
  const [rect, setRect] = useState<Rect | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const update = () => setPos(currentBlockPos(editor));
    editor.on("selectionUpdate", update);
    editor.on("update", update);
    update();
    return () => {
      editor.off("selectionUpdate", update);
      editor.off("update", update);
    };
  }, [editor]);

  useEffect(() => {
    if (pos === null || !container) return;

    const dom = editor.view.nodeDOM(pos);
    const blockEl = dom instanceof HTMLElement ? dom : dom?.parentElement ?? null;
    if (!blockEl) return;

    const measure = () => {
      const blockRect = blockEl.getBoundingClientRect();
      const containerRect = container.getBoundingClientRect();
      setRect({
        top: blockRect.top - containerRect.top + container.scrollTop,
        left: blockRect.left - containerRect.left + container.scrollLeft,
        height: blockRect.height,
      });
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(blockEl);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [editor, pos, container]);

  if (!rect || pos === null) return null;

  return (
    <div
      className="absolute z-30 flex items-center justify-center"
      style={{ top: rect.top, left: rect.left - 28, height: rect.height }}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "flex w-6 items-center justify-center self-stretch rounded-md text-neutral-600 transition-colors hover:bg-white/8 hover:text-neutral-300",
          open && "bg-white/8 text-neutral-300"
        )}
      >
        <GripVertical size={16} />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute left-full top-0 z-50 ml-1 w-48 overflow-hidden rounded-xl border border-white/[0.07] bg-[#161616] py-1.5 shadow-xl">
            {LINE_MENU_ITEMS.map((item) => (
              <button
                key={item.title}
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  item.run(editor, pos);
                  setOpen(false);
                }}
                className={cn(
                  "flex w-full items-center gap-2.5 px-3 py-2 text-left text-[13px] transition-colors",
                  item.isActive(editor) ? "bg-white/8 text-white" : "text-neutral-400 hover:bg-white/6 hover:text-white"
                )}
              >
                <item.icon size={14} className="shrink-0 text-neutral-500" />
                {item.title}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
