"use client";

// NozzleInspector.tsx — right-side 2D panel of the /ship-editor. Always visible: it follows the
// selected nozzle (body intentionally empty for now — editable fields come in a later step), or
// shows a placeholder when no nozzle exists. Pure 2D (no three.js import): receives the nozzle
// through props.
import { useState } from "react";
import { Check, ClipboardPaste, Copy, RotateCcw, Trash2 } from "lucide-react";
import type { RcsNozzle, Vec3 } from "../../models/ships/shared/ThrusterKit";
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

// Target of the fires copy/paste buttons: one dof axis, or "all" for the whole fires object.
type FiresTarget = (typeof DOF_AXES)[number] | "all";

export default function NozzleInspector({ nozzle, hasNozzles, shipLocked, onChange, onResetPosition, onResetAxes, onDelete }: NozzleInspectorProps) {
  // Axis index whose value was just copied (brief check-mark feedback on its copy button)
  const [copiedAxis, setCopiedAxis] = useState<number | null>(null);

  // Copy a text into the clipboard, then flash a check mark on the clicked button for 1 s.
  const copyToClipboard = (text: string, axisIndex: number) => {
    navigator.clipboard.writeText(text);
    setCopiedAxis(axisIndex);
    setTimeout(() => setCopiedAxis((current) => (current === axisIndex ? null : current)), 1000);
  };

  // Axis index whose value was just pasted (brief check-mark feedback on its paste button)
  const [pastedAxis, setPastedAxis] = useState<number | null>(null);

  // Read the clipboard and apply it: axisIndex >= 0 -> single axis, -1 -> whole [x, y, z] position.
  // Every number found in the text is used, so "[0.1, -0.2, 0.3]", "0.1, -0.2, 0.3" and "0.1" all work.
  const pasteFromClipboard = async (axisIndex: number) => {
    if (!nozzle) return;
    let text = "";
    try {
      text = await navigator.clipboard.readText();
    } catch {
      return; // clipboard read refused (permissions): nothing to paste
    }
    const numbers = (text.match(/-?\d*\.?\d+(?:e[+-]?\d+)?/gi) ?? []).map(Number).filter((value) => !Number.isNaN(value));
    if (numbers.length === 0) return;
    if (axisIndex === -1) {
      if (numbers.length < 3) return; // not a full position
      onChange({ ...nozzle, pos: [numbers[0], numbers[1], numbers[2]] });
    } else {
      const newPos: Vec3 = [...nozzle.pos];
      newPos[axisIndex] = numbers[0];
      onChange({ ...nozzle, pos: newPos });
    }
    setPastedAxis(axisIndex);
    setTimeout(() => setPastedAxis((current) => (current === axisIndex ? null : current)), 1000);
  };

  // Feedback states of the fires copy/paste buttons (same 1 s check-mark pattern as the position ones)
  const [copiedFires, setCopiedFires] = useState<FiresTarget | null>(null);
  const [pastedFires, setPastedFires] = useState<FiresTarget | null>(null);

  // Copy one axis sign ("+", "−" or "none") or the whole fires object as JSON ("all").
  const copyFiresToClipboard = (target: FiresTarget) => {
    if (!nozzle) return;
    const sign = target === "all" ? undefined : nozzle.fires[target];
    const text = target === "all" ? JSON.stringify(nozzle.fires) : sign === undefined ? "none" : sign > 0 ? "+" : "−";
    navigator.clipboard.writeText(text);
    setCopiedFires(target);
    setTimeout(() => setCopiedFires((current) => (current === target ? null : current)), 1000);
  };

  // Paste one axis sign or the whole fires object ("all") from the clipboard.
  // Single axis accepts "+", "1", "−", "-", "-1" (anything else, e.g. "none", clears the axis).
  // "all" expects a JSON object whose known axes hold ±1: {"trans":1,"yaw":-1}
  const pasteFiresFromClipboard = async (target: FiresTarget) => {
    if (!nozzle) return;
    let text = "";
    try {
      text = await navigator.clipboard.readText();
    } catch {
      return; // clipboard read refused (permissions): nothing to paste
    }
    const newFires: RcsNozzle["fires"] = { ...nozzle.fires };
    if (target === "all") {
      let parsed: unknown;
      try {
        parsed = JSON.parse(text);
      } catch {
        return; // not JSON: not a whole fires object
      }
      if (typeof parsed !== "object" || parsed === null) return;
      for (const axis of DOF_AXES) {
        const value = (parsed as Record<string, unknown>)[axis];
        if (value === 1 || value === -1) newFires[axis] = value as 1 | -1;
        else delete newFires[axis];
      }
    } else {
      const trimmed = text.trim();
      if (trimmed === "+" || trimmed === "1") newFires[target] = 1;
      else if (trimmed === "−" || trimmed === "-" || trimmed === "-1") newFires[target] = -1;
      else delete newFires[target]; // "none" or anything else clears the axis
    }
    onChange({ ...nozzle, fires: newFires });
    setPastedFires(target);
    setTimeout(() => setPastedFires((current) => (current === target ? null : current)), 1000);
  };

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
            <div className="mt-2 flex items-center justify-between font-bold uppercase tracking-wider text-zinc-400">
              <span>position</span>
              <span className="flex items-center gap-1">
              {/* copy button: puts the whole [x, y, z] position into the clipboard (axisIndex -1 = no single axis) */}
              <button
                onClick={() => copyToClipboard(`[${nozzle.pos.map((coord) => coord.toFixed(3)).join(", ")}]`, -1)}
                title={`copier la position [${nozzle.pos.map((coord) => coord.toFixed(3)).join(", ")}]`}
                aria-label="Copier la position complète"
                className="rounded border border-zinc-700 bg-zinc-900 p-1 text-zinc-300 hover:bg-zinc-800"
              >
                {copiedAxis === -1 ? <Check size={12} /> : <Copy size={12} />}
              </button>
              {/* paste button: reads the clipboard and fills the whole [x, y, z] position */}
              <button
                onClick={() => pasteFromClipboard(-1)}
                disabled={!shipLocked}
                title="coller la position complète [x, y, z] depuis le presse-papiers"
                aria-label="Coller la position complète"
                className="rounded border border-zinc-700 bg-zinc-900 p-1 text-zinc-300 hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {pastedAxis === -1 ? <Check size={12} /> : <ClipboardPaste size={12} />}
              </button>
              </span>
            </div>
            <div className="mt-1 flex flex-col gap-1">
              {(["X", "Y", "Z"] as const).map((axisLabel, axisIndex) => (
                <label key={axisLabel} className="flex items-center justify-between gap-2">
                  <span>{axisLabel}</span>
                  <span className="flex items-center gap-1">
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
                    {/* copy button: puts this single axis value into the clipboard */}
                    <button
                      onClick={() => copyToClipboard(nozzle.pos[axisIndex].toFixed(3), axisIndex)}
                      title={`copier ${axisLabel} = ${nozzle.pos[axisIndex].toFixed(3)}`}
                      aria-label={`Copier la valeur ${axisLabel}`}
                      className="rounded border border-zinc-700 bg-zinc-900 p-1 text-zinc-300 hover:bg-zinc-800"
                    >
                      {copiedAxis === axisIndex ? <Check size={12} /> : <Copy size={12} />}
                    </button>
                    {/* paste button: reads the clipboard and writes the first number into this axis */}
                    <button
                      onClick={() => pasteFromClipboard(axisIndex)}
                      disabled={!shipLocked}
                      title={`coller dans ${axisLabel}`}
                      aria-label={`Coller dans ${axisLabel}`}
                      className="rounded border border-zinc-700 bg-zinc-900 p-1 text-zinc-300 hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      {pastedAxis === axisIndex ? <Check size={12} /> : <ClipboardPaste size={12} />}
                    </button>
                  </span>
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
            <div className="mt-3 flex items-center justify-between font-bold uppercase tracking-wider text-zinc-400">
              <span>axes</span>
              <span className="flex items-center gap-1">
                {/* copy button: puts the whole fires object as JSON into the clipboard ("all" = every axis) */}
                <button
                  onClick={() => copyFiresToClipboard("all")}
                  title={`copier tous les axes ${JSON.stringify(nozzle.fires)}`}
                  aria-label="Copier tous les axes"
                  className="rounded border border-zinc-700 bg-zinc-900 p-1 text-zinc-300 hover:bg-zinc-800"
                >
                  {copiedFires === "all" ? <Check size={12} /> : <Copy size={12} />}
                </button>
                {/* paste button: reads a JSON fires object from the clipboard and fills every axis */}
                <button
                  onClick={() => pasteFiresFromClipboard("all")}
                  disabled={!shipLocked}
                  title='coller tous les axes depuis le presse-papiers (ex. {"trans":1,"yaw":-1})'
                  aria-label="Coller tous les axes"
                  className="rounded border border-zinc-700 bg-zinc-900 p-1 text-zinc-300 hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {pastedFires === "all" ? <Check size={12} /> : <ClipboardPaste size={12} />}
                </button>
              </span>
            </div>
            <div className="mt-1 flex flex-col gap-1">
              {DOF_AXES.map((axis) => {
                const sign = nozzle.fires[axis];
                return (
                  <label key={axis} className="flex items-center justify-between gap-2" title={axis}>
                    <span>{DOF_AXIS_LABELS[axis]}</span>
                    <span className="flex items-center gap-1">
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
                      {/* copy button: puts this axis sign ("+", "−" or "none") into the clipboard */}
                      <button
                        onClick={() => copyFiresToClipboard(axis)}
                        title={`copier ${axis} = ${sign === undefined ? "none" : sign > 0 ? "+" : "−"}`}
                        aria-label={`Copier l'axe ${axis}`}
                        className="rounded border border-zinc-700 bg-zinc-900 p-1 text-zinc-300 hover:bg-zinc-800"
                      >
                        {copiedFires === axis ? <Check size={12} /> : <Copy size={12} />}
                      </button>
                      {/* paste button: reads the clipboard and sets this axis sign */}
                      <button
                        onClick={() => pasteFiresFromClipboard(axis)}
                        disabled={!shipLocked}
                        title={`coller dans ${axis}`}
                        aria-label={`Coller dans l'axe ${axis}`}
                        className="rounded border border-zinc-700 bg-zinc-900 p-1 text-zinc-300 hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        {pastedFires === axis ? <Check size={12} /> : <ClipboardPaste size={12} />}
                      </button>
                    </span>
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
