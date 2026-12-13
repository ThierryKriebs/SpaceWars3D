"use client";

// Toolbar.tsx — vertical toolbar of the /ship-editor hub: one button per editing tool.
// The tool list (id, label, icon) lives in tools.ts — this component does not change
// when a tool is added.

import type { EditorTool } from "./tools";

type ToolbarProps = {
  tools: EditorTool[];
  activeTool: string | null;
  onSelect: (id: string) => void;
  disabled?: boolean; // e.g. unsaved changes in the active tool: switching tools is blocked
};

export default function Toolbar({ tools, activeTool, onSelect, disabled = false }: ToolbarProps) {
  return (
    <div className="absolute left-4 top-24 z-10 min-h-48 w-28 rounded border border-zinc-700 bg-zinc-900 p-2 font-mono text-[11px]">
      <div className="mb-2 border-b border-zinc-700 pb-1 text-center font-bold uppercase tracking-widest text-zinc-100">outils</div>
      <div className="grid grid-cols-2 gap-2">
      {tools.map((tool) => {
        const Icon = tool.icon;
        const active = tool.id === activeTool;
        return (
          <button
            key={tool.id}
            onClick={() => onSelect(tool.id)}
            disabled={disabled}
            title={tool.label}
            aria-label={tool.label}
            className={`rounded border p-2 hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40 ${
              active ? "border-blue-500 bg-blue-900 text-blue-200" : "border-zinc-700 bg-zinc-900 text-zinc-300"
            }`}
          >
            {Icon ? <Icon size={18} /> : <span className="text-xs">{tool.label}</span>}
          </button>
        );
      })}
      </div>
    </div>
  );
}
