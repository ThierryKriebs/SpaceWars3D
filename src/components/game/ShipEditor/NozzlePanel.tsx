"use client";

// NozzlePanel.tsx — 2D overlay panel of the /ship-editor: one clickable row per placed nozzle,
// a sticky header that stays visible while scrolling, and one column per dof axis with a clear
// symbol when the nozzle acts on that axis. Pure 2D (no three.js import): it receives the
// nozzles and the selection through props and reports clicks upward.
// $$ Composant 2D pur : reçoit nozzles, selectedIndex, onSelect
// $$ Tableau avec en-tête fixe (sticky) + liste déroulante
// $$ Chaque ligne : n° + 6 axes, symbole clair (ex. + / -) si fires[axe] existe, sinon rien
// $$ Clic sur une ligne -> onSelect(index) pour allumer le marqueur 3D en bleu
import type { RcsNozzle } from "../models/ships/shared/ThrusterKit";

// The six dof axes (validation: at least 2 nozzles per axis) — shared with index.tsx.
export const DOF_AXES = ["trans", "strafe", "lift", "pitch", "yaw", "roll"] as const;

// Display labels in French — the contract keys above stay "trans"/"yaw"/... everywhere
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
  onSelect: (index: number) => void;
};

export default function NozzlePanel({ nozzles, selectedIndex, onSelect }: NozzlePanelProps) {
  // 6-axis coverage: at least 2 nozzles per axis (the save button reads the same rule in index.tsx).
  const axisCounts = DOF_AXES.map((axis) => nozzles.filter((n) => n.fires[axis] !== undefined).length);
  return (
    // $$ Panneau délégué au composant enfant NozzlePanel (ce fichier) :
    // $$ - une ligne par tuyère, cliquable, avec son numéro
    // $$ - l'en-tête de colonnes reste visible même quand on déroule
    // $$ - 6 colonnes d'axes avec un symbole si la tuyère agit sur l'axe, sinon un point
    // $$ - la ligne de couverture (2 tuyères mini par axe) reste en bas du panneau
    <div className="absolute bottom-16 left-0 flex max-h-64 w-[34rem] flex-col rounded border border-zinc-700 bg-zinc-900/90 p-2 font-mono text-[11px] text-zinc-300">
      {nozzles.length === 0 ? (
        <span className="p-2 text-zinc-500">aucune tuyère posée — clique sur la coque</span>
      ) : (
        <>
          {/* sticky header: stays visible while the list scrolls — two rows:
              translation | rotation on top, the six axes below */}
          <div className="sticky top-0 border-b border-zinc-700 bg-zinc-900 pb-1">
            <div className="grid grid-cols-[2rem_repeat(6,minmax(0,1fr))] font-bold text-zinc-400">
              <span></span>
              <span className="col-span-3 text-center">translation</span>
              <span className="col-span-3 text-center">rotation</span>
            </div>
            <div className="grid grid-cols-[2rem_repeat(6,minmax(0,1fr))] font-bold text-zinc-400">
              <span className="text-center">n°</span>
              {DOF_AXES.map((axis) => (
                <span key={axis} className="text-center" title={axis}>
                  {DOF_AXIS_LABELS[axis]}
                </span>
              ))}
            </div>
          </div>
          {/* scrollable list */}
          <ul className="flex-1 overflow-y-auto">
            {nozzles.map((nozzle, index) => (
              <li key={index}>
                <button
                  onClick={() => onSelect(index)}
                  title={`${nozzle.id} pos [${nozzle.pos.map((c) => c.toFixed(3)).join(", ")}] — exhaust [${nozzle.exhaust.map((c) => c.toFixed(3)).join(", ")}]`}
                  className={`grid w-full grid-cols-[2rem_repeat(6,minmax(0,1fr))] px-1 py-0.5 text-left hover:bg-zinc-800 ${selectedIndex === index ? "bg-blue-900 text-blue-200" : ""}`}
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
  );
}
