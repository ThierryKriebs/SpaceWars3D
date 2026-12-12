"use client";

// NozzlePanel.tsx — 2D overlay panel of the /ship-editor: one clickable row per placed nozzle,
// a sticky header that stays visible while scrolling, and one column per dof axis with a clear
// symbol when the nozzle acts on that axis. Pure 2D (no three.js import): it receives the
// nozzles and the selection through props and reports clicks upward.
// Pure 2D component: receives nozzles, selectedIndex, onSelect
// Table with a sticky header + scrollable list
// Each row: number + 6 axes, clear symbol (+ / -) when fires[axis] exists, otherwise nothing
// Clicking a row calls onSelect(index) to light the 3D marker in blue
import { useEffect, useRef } from "react";
import { Trash2 } from "lucide-react";
import type { RcsNozzle } from "../../models/ships/shared/ThrusterKit";

// The six dof axes, ordered X, Y, Z within each group (validation: at least 2 nozzles per axis).
// Shared with index.tsx (coverage check) — only the DISPLAY order matters here.
export const DOF_AXES = ["strafe", "lift", "trans", "pitch", "yaw", "roll"] as const;

// Display labels are French UI text — the contract keys above stay "trans"/"yaw"/... everywhere
// (ShipCommands fields, fires keys, ship tables, shown as tooltip on each column).
export const DOF_AXIS_LABELS: Record<(typeof DOF_AXES)[number], string> = {
  trans: "profondeur Z",
  strafe: "X",
  lift: "Y",
  pitch: "tangage X",
  yaw: "lacet Y",
  roll: "roulis Z",
};

type NozzlePanelProps = {
  nozzles: RcsNozzle[];
  selectedIndex: number | null;
  shipLocked: boolean; // delete buttons are disabled until the ship is selected (locked)
  onSelect: (index: number) => void; // selection pair with selectedIndex (value/onChange style)
  
  // All parent actions: the delete buttons (per row + delete-all in the column header) and the
  // buttons below the bordered box (test keyboard on the left, gap, then cancel + save).
  actions: {
    // Delete button on the right of each row calls onDelete(index).
    // The parent fixes the selection when the deleted index was before or equal to the selection.
    onDelete: (index: number) => void;
    
    // Header button of the delete column calls onDeleteAll(): temporarily deletes every nozzle
    // (the parent asks for confirmation first).
    onDeleteAll: () => void;
    
    testMode: boolean;
    onToggleTestMode: () => void;
    onCancel: () => void;
    onSave: () => void;
    canSave: boolean;
    saveStatus: string | null;
  };
};

export default function NozzlePanel({ nozzles, selectedIndex, shipLocked, onSelect, actions }: NozzlePanelProps) {
  // 6-axis coverage: at least 2 nozzles per axis (the save button reads the same rule in index.tsx).
  const axisCounts = DOF_AXES.map((axis) => nozzles.filter((n) => n.fires[axis] !== undefined).length);
  // Auto-scroll the list to the bottom whenever a nozzle is added.
  const listRef = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [nozzles.length]);
  return (
    // Panel delegated to the child component NozzlePanel (this file):
    // - one clickable row per nozzle, with its number
    // - the column header stays visible while scrolling
    // - 6 axis columns with a symbol when the nozzle acts on that axis, nothing otherwise
    // - the coverage line (at least 2 nozzles per axis) stays at the bottom of the panel
    <div className="absolute bottom-16 left-0 flex w-[36rem] flex-col">
      <div className="flex max-h-64 flex-col rounded border border-zinc-700 bg-zinc-900/90 p-2 font-mono text-[11px] text-zinc-300">
      {nozzles.length === 0 ? (
        <span className="p-2 text-zinc-500">aucune tuyère posée — clique sur la coque</span>
      ) : (
        <>
          {/* scrollable list (auto-scrolls to the bottom when a nozzle is added).
              The sticky header lives INSIDE the list, so header and rows share the same width
              and the delete column stays aligned even when the scrollbar appears. */}
          <ul ref={listRef} className="flex-1 overflow-y-auto">
            {/* sticky header: stays visible while the list scrolls — two rows:
                translation | rotation on top, the six axes below */}
            <li className="sticky top-0 z-10 border-b border-zinc-700 bg-zinc-900 pb-1">
              <div className="flex items-center">
                <div className="grid flex-1 grid-cols-[2rem_repeat(6,minmax(0,1fr))] font-bold text-zinc-400">
                  <span></span>
                  <span className="col-span-3 text-center">translation</span>
                  <span className="col-span-3 text-center">rotation</span>
                </div>
                {/* same spacer as the axis row, so both header lines stay aligned with the rows */}
                <span className="ml-1 w-7 shrink-0"></span>
              </div>
              <div className="flex items-center">
                <div className="grid flex-1 grid-cols-[2rem_repeat(6,minmax(0,1fr))] font-bold text-zinc-400">
                  <span className="text-center">n°</span>
                  {DOF_AXES.map((axis) => (
                    <span key={axis} className="whitespace-nowrap text-center" title={axis}>
                      {DOF_AXIS_LABELS[axis]}
                    </span>
                  ))}
                </div>
                {/* delete-all button in the delete column header (same width as the row buttons, so columns stay aligned) */}
                <button
                  onClick={actions.onDeleteAll}
                  disabled={!shipLocked}
                  title={shipLocked ? "supprimer (non définitivement) toutes les tuyères" : "sélectionne d'abord le vaisseau"}
                  className="ml-1 flex w-7 shrink-0 items-center justify-center rounded border border-zinc-700 px-1.5 py-0.5 text-red-400 hover:bg-red-900 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </li>
            {nozzles.map((nozzle, index) => (
              <li key={index}>
                {/* The row is a flex: the select <button> (grid with number + 6 axes) and,
                    as a sibling (never nested in a button), a small delete button -> onDelete(index) */}
                <div className="flex items-center">
                  <button
                    onClick={() => onSelect(index)}
                    title={`${nozzle.id} pos [${nozzle.pos.map((c) => c.toFixed(3)).join(", ")}] — exhaust [${nozzle.exhaust.map((c) => c.toFixed(3)).join(", ")}]`}
                    className={`grid flex-1 grid-cols-[2rem_repeat(6,minmax(0,1fr))] px-1 py-0.5 text-left hover:bg-zinc-800 ${selectedIndex === index ? "bg-blue-900 text-blue-200" : ""}`}
                  >
                    <span className="text-center">{index + 1}</span>
                    {DOF_AXES.map((axis) => {
                      const sign = nozzle.fires[axis];
                      return (
                        <span key={axis} className={`text-center ${sign === undefined ? "" : "font-bold text-zinc-100"}`}>
                          {sign === undefined ? "" : sign > 0 ? "+" : "−"}
                        </span>
                      );
                    })}
                  </button>
                  <button
                    onClick={() => actions.onDelete(index)}
                    disabled={!shipLocked}
                    title={shipLocked ? `supprimer (non définitivement) ${nozzle.id}` : "sélectionne d'abord le vaisseau"}
                    className="ml-1 w-7 shrink-0 rounded border border-zinc-700 px-1.5 py-0.5 text-red-400 hover:bg-red-900 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
          {/* 6-axis coverage check: at least 2 nozzles per axis */}
          <div className="mt-1 border-t border-zinc-700 pt-1 text-zinc-400">
            {DOF_AXES.map((axis, axisIndex) => `${DOF_AXIS_LABELS[axis]} ${axisCounts[axisIndex]}/2${axisCounts[axisIndex] >= 2 ? " OK" : " missing"}`).join(" | ")}
          </div>
        </>
      )}
      </div>
      {/* action buttons below the bordered box (outside it, so the table keeps its max height) */}
      <div className="mt-2 flex items-center text-sm text-zinc-100">
        <button
          onClick={actions.onToggleTestMode}
          title="activer/désactiver les touches clavier pour allumer les tuyères en direct"
          className={`rounded border px-4 py-2 hover:bg-zinc-800 ${actions.testMode ? "border-green-500 bg-green-900 text-green-200" : "border-zinc-700 bg-zinc-900"}`}
        >
          {actions.testMode ? "test clavier : ON" : "test clavier : OFF"}
        </button>

        {/* gap between test keyboard and cancel/save */}
        <div className="ml-8 flex items-center gap-2">
          <button
            onClick={actions.onCancel}
            title="annuler : déverrouiller le vaisseau et supprimer les tuyères posées"
            className="rounded border border-zinc-700 bg-zinc-900 px-4 py-2 hover:bg-zinc-800"
          >
            annuler
          </button>

          <button
            onClick={actions.onSave}
            disabled={!actions.canSave}
            title={actions.canSave ? "écrire la table RCS_NOZZLES dans le fichier du vaisseau" : "il faut au moins 2 tuyères par axe (voir panneau)"}
            className="rounded border border-zinc-700 bg-zinc-900 px-4 py-2 hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40"
          >
            enregistrer
          </button>

          {actions.saveStatus && <span className="text-xs text-zinc-400">{actions.saveStatus}</span>}
        </div>
      </div>
    </div>
  );
}
