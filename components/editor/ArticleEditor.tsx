"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";
import { Markdown, type MarkdownStorage } from "tiptap-markdown";
import { forwardRef, useEffect, useImperativeHandle, useState } from "react";

import { SlashCommand } from "./extensions/slashCommand";
import { renderSlashMenu } from "./SlashMenu";
import { LineHandle } from "./LineHandle";

type Props = {
  initialMarkdown: string;
  onChange: (markdown: string) => void;
  placeholder?: string;
  autoFocus?: boolean;
};

export type ArticleEditorHandle = {
  focus: () => void;
};

export const ArticleEditor = forwardRef<ArticleEditorHandle, Props>(function ArticleEditor(
  { initialMarkdown, onChange, placeholder, autoFocus },
  ref
) {
  const [container, setContainer] = useState<HTMLDivElement | null>(null);

  const editor = useEditor({
    immediatelyRender: false,
    autofocus: autoFocus ? "end" : false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3, 4, 5, 6] },
        link: {
          openOnClick: false,
          autolink: false,
          protocols: ["http", "https"],
        },
      }),
      Image.configure({ HTMLAttributes: { class: "rounded-lg" } }),
      Placeholder.configure({
        placeholder: placeholder ?? "Type '/' for commands…",
      }),
      SlashCommand.configure({
        suggestion: { render: renderSlashMenu },
      }),
      Markdown.configure({
        html: false,
        linkify: false,
        bulletListMarker: "-",
        transformPastedText: true,
        transformCopiedText: false,
      }),
    ],
    content: initialMarkdown,
    onUpdate: ({ editor }) => {
      const markdownStorage = (editor.storage as unknown as { markdown: MarkdownStorage }).markdown;
      onChange(markdownStorage.getMarkdown());
    },
    editorProps: {
      attributes: {
        class: "article-editor-prose max-w-none min-h-[400px] text-[15px] leading-7 text-neutral-200 outline-none",
      },
    },
  });

  useEffect(() => {
    return () => { editor?.destroy(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useImperativeHandle(ref, () => ({
    focus: () => editor?.chain().focus("start").run(),
  }), [editor]);

  if (!editor) return null;

  return (
    <div ref={setContainer} className="article-editor relative">
      <LineHandle editor={editor} container={container} />
      <EditorContent editor={editor} />
    </div>
  );
});
