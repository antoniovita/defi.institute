import { createRoot, type Root } from "react-dom/client";
import { cn } from "@/lib/utils";
import { SLASH_COMMAND_ITEMS, type SlashCommandItem, type SlashCommandSuggestionRender } from "./extensions/slashCommand";
import type { Editor, Range } from "@tiptap/core";

function SlashMenuList({
  items, selected, onSelect,
}: {
  items: SlashCommandItem[];
  selected: number;
  onSelect: (item: SlashCommandItem) => void;
}) {
  if (items.length === 0) {
    return (
      <div className="w-64 rounded-xl border border-white/[0.07] bg-[#161616] px-3 py-2 text-[13px] text-neutral-600 shadow-xl">
        No matches
      </div>
    );
  }

  return (
    <div className="w-64 overflow-hidden rounded-xl border border-white/[0.07] bg-[#161616] py-1.5 shadow-xl">
      {items.map((item, i) => (
        <button
          key={item.title}
          type="button"
          onMouseDown={(e) => { e.preventDefault(); onSelect(item); }}
          className={cn(
            "flex w-full items-center gap-2.5 px-3 py-2 text-left text-[13px] transition-colors",
            i === selected ? "bg-white/8 text-white" : "text-neutral-400"
          )}
        >
          <item.icon size={14} className="shrink-0 text-neutral-500" />
          {item.title}
        </button>
      ))}
    </div>
  );
}

export const renderSlashMenu: SlashCommandSuggestionRender = () => {
  let root: Root | null = null;
  let el: HTMLDivElement | null = null;
  let unmount: (() => void) | null = null;
  let items: SlashCommandItem[] = SLASH_COMMAND_ITEMS;
  let selected = 0;
  let currentEditor: Editor | null = null;
  let currentRange: Range | null = null;

  const select = (item: SlashCommandItem) => {
    if (!currentEditor || !currentRange) return;
    item.command({ editor: currentEditor, range: currentRange });
  };

  const paint = () => {
    if (!root) return;
    root.render(<SlashMenuList items={items} selected={selected} onSelect={select} />);
  };

  return {
    onStart: (props) => {
      items = props.items;
      selected = 0;
      currentEditor = props.editor;
      currentRange = props.range;

      el = document.createElement("div");
      root = createRoot(el);
      paint();

      if (props.mount) {
        unmount = props.mount(el);
      }
    },
    onUpdate: (props) => {
      items = props.items;
      selected = 0;
      currentEditor = props.editor;
      currentRange = props.range;
      paint();
    },
    onKeyDown: (props) => {
      if (props.event.key === "Escape") return true;
      if (props.event.key === "ArrowDown") {
        selected = (selected + 1) % Math.max(items.length, 1);
        paint();
        return true;
      }
      if (props.event.key === "ArrowUp") {
        selected = (selected - 1 + Math.max(items.length, 1)) % Math.max(items.length, 1);
        paint();
        return true;
      }
      if (props.event.key === "Enter") {
        const item = items[selected];
        if (item) select(item);
        return true;
      }
      return false;
    },
    onExit: () => {
      unmount?.();
      root?.unmount();
      root = null;
      el = null;
    },
  };
};
