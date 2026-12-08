"use client";

// NozzleInspector.tsx — right-side 2D panel of the /ship-editor. Always visible: it follows the
// selected nozzle (body intentionally empty for now — editable fields come in a later step), or
// shows a placeholder when no nozzle exists. Pure 2D (no three.js import): receives the nozzle
// through props.
import { RotateCcw, Trash2 } from "lucide-react";
import type { RcsNozzle, Vec3 } from "../models/ships/shared/ThrusterKit";
import { DOF_AXES, DOF_AXIS_LABELS } from "./NozzlePanel";

type NozzleInspectorProps = {
  nozzle: RcsNozzle | null; // the selected nozzle, null if none selected
  hasNozzles: boolean; // false only when the ship has NO nozzle at all
  shipLocked: boolean; // fields are editable only once the ship is locked (selected)
  onChange: (updatedNozzle: RcsNozzle) => void; // reports edits upward (pos fields for now)
  onResetPosition: () => void; // back to the original position from the ship's file table
  onResetAxes: () => void; // back to the original fires (axes) from the ship's file table
  onDelete: () => void; // deletes the selected nozzle (handled by the parent, index.tsx)
};

export default function NozzleInspector({ nozzle, hasNozzles, shipLocked, onChange, onResetPosition, onResetAxes, onDelete }: NozzleInspectorProps) {
  return (
    <div
      className={`absolute right-0 top-32 flex min-h-40 w-72 flex-col rounded border-2 p-3 font-mono text-[11px] ${
        nozzle ? "border-[#3399ff] bg-blue-900/40 text-blue-200" : "border-zinc-700 bg-zinc-900/90 text-zinc-300"
      }`}
    >
      <div className={`border-b pb-1 font-bold uppercase tracking-widest ${nozzle ? "border-[#3399ff] text-blue-200" : "border-zinc-700 text-zinc-100"}`}>inspecteur de tuyère</div>
      <div className="pb-2 pt-2">
        {nozzle ? (
          <>
            <div className="flex items-center justify-between gap-2">
              <span className="font-bold text-zinc-100">tuyère numéro {nozzle.id.replace("nozzle-", "")}</span>
              <button
                onClick={onDelete}
                disabled={!shipLocked}
                title="supprimer cette tuyère"
                aria-label="Supprimer cette tuyère"
                className="rounded border border-zinc-700 bg-zinc-900 p-1 text-zinc-300 hover:bg-red-900 hover:text-red-200 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Trash2 size={12} />
              </button>
            </div>
            
            {/* section position X/Y/Z */}
            <div className="mt-2 font-bold uppercase tracking-wider text-zinc-400">position</div>
            <div className="mt-1 flex flex-col gap-1">
              {(["X", "Y", "Z"] as const).map((axisLabel, axisIndex) => (
                <label key={axisLabel} className="flex items-center justify-between gap-2">
                  <span>{axisLabel}</span>
                  <input
                    type="number"
                    step={0.01}
                    disabled={!shipLocked}
                    
                    title={shipLocked ? undefined : "sélectionne d'abord le vaisseau"}
                    value={nozzle.pos[axisIndex].toFixed(3)}
                    
                    onChange={(event) => {
                      const newValue = parseFloat(event.target.value);
                      if (Number.isNaN(newValue)) return;
                    
                      const newPos: Vec3 = [...nozzle.pos];
                      newPos[axisIndex] = newValue;
                      onChange({ ...nozzle, pos: newPos });
                    }}
                    className="w-20 rounded border border-zinc-700 bg-zinc-900 px-1 py-0.5 text-right disabled:cursor-not-allowed disabled:opacity-40"
                  />
                </label>
              ))}
            </div>
            <button
              onClick={onResetPosition}
              disabled={!shipLocked}
              title="revenir à la position d'origine (table du vaisseau)"
              className="mt-2 flex items-center justify-center gap-1 rounded border border-zinc-700 bg-zinc-900 px-2 py-1 hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <RotateCcw size={12} /> réinitialiser
            </button>

            {/* small centered divider between the Position and Axes sections */}
            <div className="mx-auto mt-3 h-px w-32 bg-zinc-700" />

            {/* section axes (3 translations + 3 rotations) — dropdown per axis: X (none) / + / − */}
            <div className="mt-3 font-bold uppercase tracking-wider text-zinc-400">axes</div>
            <div className="mt-1 flex flex-col gap-1">
              {DOF_AXES.map((axis) => {
                const sign = nozzle.fires[axis];
                return (
                  <label key={axis} className="flex items-center justify-between gap-2" title={axis}>
                    <span>{DOF_AXIS_LABELS[axis]}</span>
                    <select
                      value={sign === undefined ? "none" : sign > 0 ? "+" : "−"}
                      disabled={!shipLocked}
                      title={shipLocked ? undefined : "sélectionne d'abord le vaisseau"}
                      onChange={(event) => {
                        const choice = event.target.value;
                        const newFires: RcsNozzle["fires"] = { ...nozzle.fires };
                        if (choice === "none") delete newFires[axis];
                        else newFires[axis] = choice === "+" ? 1 : -1;
                        onChange({ ...nozzle, fires: newFires });
                      }}
                      className="rounded border border-zinc-700 bg-zinc-900 px-1 py-0.5 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <option value="none">{"\u00A0"}</option>
                      <option value="+">+</option>
                      <option value="−">−</option>
                    </select>
                  </label>
                );
              })}
            </div>
            <button
              onClick={onResetAxes}
              disabled={!shipLocked}
              title="revenir aux axes d'origine (table du vaisseau)"
              className="mt-2 flex items-center justify-center gap-1 rounded border border-zinc-700 bg-zinc-900 px-2 py-1 hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <RotateCcw size={12} /> réinitialiser
            </button>

            {/* small centered divider between the Axes and Display sections */}
            <div className="mx-auto mt-3 h-px w-32 bg-zinc-700" />

            {/* section display: plumeOnly toggle — render only the gas plume, no 3D nozzle hardware */}
            <div className="mt-3 font-bold uppercase tracking-wider text-zinc-400">affichage</div>
            <label className="mt-1 flex items-center justify-between gap-2" title="plume seule : la coque a déjà ses propres orifices, pas de matériel 3D de tuyère">
              <span>plume seule</span>
              <input
                type="checkbox"
                disabled={!shipLocked}
                checked={nozzle.plumeOnly ?? false}
                onChange={(event) => onChange({ ...nozzle, plumeOnly: event.target.checked })}
                className="disabled:cursor-not-allowed disabled:opacity-40"
              />
            </label>
          </>
        ) : hasNozzles ? (
          <span className="text-zinc-500">aucune tuyère sélectionnée</span>
        ) : (
          <span className="text-zinc-500">aucun RCS présent</span>
        )}
      </div>
      {/* footer: pinned to the bottom of the panel (flex column + min-h), explains the lock */}
      {!shipLocked && <footer className={`mt-auto border-t pt-2 text-zinc-500 ${nozzle ? "border-[#3399ff]" : "border-zinc-700"}`}>sélectionner au préalable le vaisseau pour pouvoir le modifier</footer>}
    </div>
  );
}
