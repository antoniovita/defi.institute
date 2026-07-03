import { Extension } from "@tiptap/core";
import Suggestion, { type SuggestionOptions } from "@tiptap/suggestion";
import type { Editor, Range } from "@tiptap/core";
import {
  Heading1, Heading2, Heading3, List, ListOrdered, Quote, Code, Image as ImageIcon, Minus,
  type LucideIcon,
} from "lucide-react";
import { isSafeUrl } from "@/lib/safeUrl";

export type SlashCommandItem = {
  title: string;
  icon: LucideIcon;
  command: (props: { editor: Editor; range: Range }) => void;
};

const insertImage = (editor: Editor, range: Range) => {
  const url = window.prompt("Image URL");
  if (!url) { editor.chain().focus().deleteRange(range).run(); return; }
  if (!isSafeUrl(url)) { window.alert("Only http(s) image URLs are allowed."); editor.chain().focus().deleteRange(range).run(); return; }
  editor.chain().focus().deleteRange(range).setImage({ src: url }).run();
};

export const SLASH_COMMAND_ITEMS: SlashCommandItem[] = [
  {
    title: "Heading 1",
    icon: Heading1,
    command: ({ editor, range }) => editor.chain().focus().deleteRange(range).setNode("heading", { level: 1 }).run(),
  },
  {
    title: "Heading 2",
    icon: Heading2,
    command: ({ editor, range }) => editor.chain().focus().deleteRange(range).setNode("heading", { level: 2 }).run(),
  },
  {
    title: "Heading 3",
    icon: Heading3,
    command: ({ editor, range }) => editor.chain().focus().deleteRange(range).setNode("heading", { level: 3 }).run(),
  },
  {
    title: "Bulleted list",
    icon: List,
    command: ({ editor, range }) => editor.chain().focus().deleteRange(range).toggleBulletList().run(),
  },
  {
    title: "Numbered list",
    icon: ListOrdered,
    command: ({ editor, range }) => editor.chain().focus().deleteRange(range).toggleOrderedList().run(),
  },
  {
    title: "Quote",
    icon: Quote,
    command: ({ editor, range }) => editor.chain().focus().deleteRange(range).toggleBlockquote().run(),
  },
  {
    title: "Code block",
    icon: Code,
    command: ({ editor, range }) => editor.chain().focus().deleteRange(range).toggleCodeBlock().run(),
  },
  {
    title: "Image",
    icon: ImageIcon,
    command: ({ editor, range }) => insertImage(editor, range),
  },
  {
    title: "Divider",
    icon: Minus,
    command: ({ editor, range }) => editor.chain().focus().deleteRange(range).setHorizontalRule().run(),
  },
];

export type SlashCommandSuggestionRender = SuggestionOptions<SlashCommandItem>["render"];

export const SlashCommand = Extension.create<{ suggestion: Partial<SuggestionOptions<SlashCommandItem>> }>({
  name: "slashCommand",

  addOptions() {
    return { suggestion: { char: "/" } };
  },

  addProseMirrorPlugins() {
    return [
      Suggestion({
        editor: this.editor,
        char: "/",
        startOfLine: false,
        items: ({ query }) =>
          SLASH_COMMAND_ITEMS.filter((item) =>
            item.title.toLowerCase().includes(query.toLowerCase())
          ),
        command: ({ editor, range, props }) => {
          (props as SlashCommandItem).command({ editor, range });
        },
        ...this.options.suggestion,
      }),
    ];
  },
});
