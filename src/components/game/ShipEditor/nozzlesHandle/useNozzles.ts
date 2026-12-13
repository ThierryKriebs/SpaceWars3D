// useNozzles.ts — all nozzle editing state and handlers of the /ship-editor.
// The hub (ShipEditor/index.tsx) only renders; this hook owns the nozzle data.

import { useEffect, useState, type Dispatch, type RefObject, type SetStateAction } from "react";
import type { ThreeEvent } from "@react-three/fiber";
import type { Group } from "three";
import type { RcsNozzle, ShipCommands, Vec3 } from "../../models/ships/shared/ThrusterKit";
import { VIEW_EXHAUST_DIRECTIONS, type EditorView } from "../views";
import { DOF_AXES } from "./NozzlePanel";
import { NOZZLE_TABLES } from "./shipTables";
import { NOZZLE_CLICK_RADIUS, determineFiresTranslationAndRotation } from "./nozzleMath";

// The six dof axes and their display labels live in NozzlePanel.tsx (shared by the
// panel and by the coverage check below) — imported at the top of this file.
type UseNozzlesParams = {
  shipId: string;
  view: EditorView;
  shipLocked: boolean;
  activeTool: string | null; // hull clicks place nozzles only when the nozzles tool is active
  setShipLocked: (locked: boolean) => void; // unlock after save/cancel so another ship can be picked
  setView: Dispatch<SetStateAction<EditorView>>; // leaving test mode in game view goes back to top
  commandsRef: RefObject<ShipCommands>; // test mode writes the keys into this envelope
  shipLocalFrameRef: RefObject<Group | null>;
  nozzleFrameRef: RefObject<Group | null>;
};

export function useNozzles(params: UseNozzlesParams) {
  const { shipId, view, shipLocked, activeTool, setShipLocked, setView, commandsRef, shipLocalFrameRef, nozzleFrameRef } = params;
  // Every hull click appends one placed nozzle (full RcsNozzle, ship local frame).
  const [nozzlePoints, setNozzlePoints] = useState<RcsNozzle[]>([]);

  // The selected nozzle turns blue with a double outline in the 3D view.
  const [selectedNozzleIndex, setSelectedNozzleIndex] = useState<number | null>(null);

  // The selected nozzle itself (null if none), shown in the right-side inspector panel
  const selectedNozzle = selectedNozzleIndex !== null ? (nozzlePoints[selectedNozzleIndex] ?? null) : null;

  // Inspector edits: replace the selected nozzle with the updated one
  const handleSelectedNozzleChange = (updatedNozzle: RcsNozzle) => {
    setNozzlePoints((prev) => prev.map((n, i) => (i === selectedNozzleIndex ? updatedNozzle : n)));
    setHasUnsavedChanges(true);
  };

  // Reset the selected nozzle's position to its original value from the ship's file table (matched by id)
  const handleResetSelectedNozzlePosition = () => {
    if (selectedNozzleIndex === null) return;
    const original = NOZZLE_TABLES[shipId]?.find((n) => n.id === nozzlePoints[selectedNozzleIndex].id);
    if (!original) return; // session-placed nozzle: no original to restore
    handleSelectedNozzleChange({ ...nozzlePoints[selectedNozzleIndex], pos: original.pos });
  };

  // Reset the selected nozzle's axes (fires) to their original values from the ship's file table
  const handleResetSelectedNozzleAxes = () => {
    if (selectedNozzleIndex === null) return;
    const original = NOZZLE_TABLES[shipId]?.find((n) => n.id === nozzlePoints[selectedNozzleIndex].id);
    if (!original) return;
    handleSelectedNozzleChange({ ...nozzlePoints[selectedNozzleIndex], fires: original.fires });
  };

  // Ids of nozzles temporarily deleted this session: their 3D hardware is hidden on the model.
  const [hidden3DNozzlesIds, setHidden3DNozzlesIds] = useState<string[]>([]);

  // Load the ship's existing nozzles as soon as the ship is displayed (not on the select click).
  useEffect(() => {
    setNozzlePoints(NOZZLE_TABLES[shipId] ? [...NOZZLE_TABLES[shipId]] : []);
    setSelectedNozzleIndex(null); // new ship: no selection
    setHidden3DNozzlesIds([]); // new ship: nothing hidden
  }, [shipId]);

  // onDelete(index): removes the nozzle from nozzlePoints and fixes selectedNozzleIndex if needed
  // (when the deleted nozzle was the selected one or came before it)
  const handleDeleteOneNozzle = (indexToDelete: number) => {
    setHasUnsavedChanges(true);
    setHidden3DNozzlesIds((prev) => [...prev, nozzlePoints[indexToDelete].id]); // hide its 3D hardware too
    setNozzlePoints((prev) => prev.filter((_, i) => i !== indexToDelete));
    // After deletion the remaining indices shift: if the deleted nozzle was before the
    // selection, shift it down by one; if it WAS the selection, select the neighbor instead
    // (the new last index is nozzlePoints.length - 2, since one nozzle was just removed).
    setSelectedNozzleIndex((prev) => (prev === null ? null : prev > indexToDelete ? prev - 1 : Math.min(prev, nozzlePoints.length - 2)));
  };

  // onDeleteAll(): temporarily deletes every nozzle (their 3D hardware is hidden too);
  // cancel restores the ship's original nozzle table. Asks first: it is a destructive action.
  const handleDeleteAllNozzles = () => {
    if (!window.confirm(`Supprimer temporairement les ${nozzlePoints.length} tuyères de ${shipId} ?`)) return;
    setHasUnsavedChanges(true);
    setHidden3DNozzlesIds((prev) => [...prev, ...nozzlePoints.map((n) => n.id)]); // prev => Last state, not the initial state, because the user may have deleted some nozzles already
    setNozzlePoints([]);
    setSelectedNozzleIndex(null);
  };

  // 6-axis coverage: saving stays disabled until every dof axis has at least 2 nozzles.
  const axisCounts = DOF_AXES.map((axis) => nozzlePoints.filter((n) => n.fires[axis] !== undefined).length);
  const canSave = nozzlePoints.length > 0 && axisCounts.every((count) => count >= 2);

  // Click on the hull (coque): r3f raycasts the click, e.point is the exact 3D intersection.
  // In game view only simulation is allowed: clicks are ignored.
  const handleHullClick = (event: ThreeEvent<PointerEvent>) => {
    if (!shipLocked || view === "game" || activeTool !== "nozzles") return; // nozzles only when the ship is selected AND the nozzles tool is active; game view = simulate only
    // One physical click raycasts several overlapping meshes, and each one bubbles this
    // handler: stop propagation so exactly ONE nozzle is placed per click.
    event.stopPropagation();
    const worldPoint = event.point; // Vector3: world coordinates of the click on the hull

    // Convert the world point to the nozzle frame (the marker group's transform = the model's inner group)
    const frame = nozzleFrameRef.current ?? shipLocalFrameRef.current;
    const localPoint = frame?.worldToLocal(worldPoint.clone());
    if (localPoint) {
      const newNozzlePos: Vec3 = [localPoint.x, localPoint.y, localPoint.z];
      // Click on/near an existing nozzle -> select it, do NOT stack a new nozzle on top of it.
      let nearestNozzleIndex = -1;
      let nearestNozzleDist = NOZZLE_CLICK_RADIUS;
      nozzlePoints.forEach((n, i) => {
        const distanceToNozzle = Math.hypot(n.pos[0] - newNozzlePos[0], n.pos[1] - newNozzlePos[1], n.pos[2] - newNozzlePos[2]);
        if (distanceToNozzle < nearestNozzleDist) {
          nearestNozzleDist = distanceToNozzle;
          nearestNozzleIndex = i;
        }
      });
      if (nearestNozzleIndex >= 0) {
        setSelectedNozzleIndex(nearestNozzleIndex); // the blue double rectangle moves to it
        return;
      }
      // Exhaust = axis of the active view, out of the hull side facing the camera
      // (already in the ship frame — the views are defined in that frame).
      const exhaust = VIEW_EXHAUST_DIRECTIONS[view];
      // Unique id: max numeric suffix among current nozzles + 1 — never collides, even after
      // deletions (a length-based id would reuse an existing id and break React keys).
      const nextNozzleId = Math.max(0, ...nozzlePoints.map((n) => parseInt(n.id.replace("nozzle-", ""), 10) || 0)) + 1;
      // New nozzle defaults to plumeOnly: most ships will be imported GLB models whose hull
      // already has its own orifices — only the gas plume is added, no 3D nozzle hardware.
      const newNozzle: RcsNozzle = { id: `nozzle-${nextNozzleId}`, pos: newNozzlePos, exhaust, fires: determineFiresTranslationAndRotation(newNozzlePos, exhaust), plumeOnly: true };
      setNozzlePoints((prevPoints) => [...prevPoints, newNozzle]);
      setHasUnsavedChanges(true);
      setSelectedNozzleIndex(nozzlePoints.length); // the new nozzle is the last one: select it (blue)
      console.log(
        "[ShipEditor] click world=" + worldPoint.toArray().map((coord) => coord.toFixed(3)),
        "pos=" + newNozzlePos.map((coord) => coord.toFixed(3)),
        "exhaust=" + exhaust.map((coord) => coord.toFixed(3))
      );
    }
  };

  const [saveStatus, setSaveStatus] = useState<string | null>(null);
  // True when nozzlePoints differ from the saved state: gates the "désélectionner" button
  // (deselecting with unsaved changes would lose them). Reset by save (success) and cancel.
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // Test mode: while on, the keyboard writes directly into the command envelope (commandsRef),
  // so the placed nozzles light up live. Keys are hardcoded for now (remapping later).
  const [testMode, setTestMode] = useState(false);
  // Toggle button (rendered inside NozzlePanel, under the table).
  const handleToggleTestMode = () => {
    if (testMode && view === "game") setView("top"); // leaving test mode while in game view: back to top view
    setTestMode((on) => !on);
  };
  useEffect(() => {
    if (!testMode) return;

    // Table of keys to command fields and values. The ±1 value is written into the command envelope
    // A dictionary with a string as key and an object as value.
    // Signs mirror what the GAME actually produces in ctl for each key (KEYMAP -> newton ->
    // ShipMirror, incl. the deliberate yaw inversion ctl.yaw = -visualRotation.y), so the editor
    // test lights the same nozzles as free flight. Roll keys are the game's roll keys.
    const TEST_KEYMAP: Record<string, { field: "trans" | "strafe" | "lift" | "pitch" | "yaw" | "roll" | "thrust"; value: number }> = {
      KeyW: { field: "trans", value: 1 },
      KeyS: { field: "trans", value: -1 },
      KeyA: { field: "strafe", value: -1 },
      KeyD: { field: "strafe", value: 1 },
      ShiftLeft: { field: "lift", value: 1 },
      ControlLeft: { field: "lift", value: -1 },
      Numpad8: { field: "pitch", value: -1 },
      Numpad5: { field: "pitch", value: 1 },
      Numpad4: { field: "yaw", value: -1 },
      Numpad6: { field: "yaw", value: 1 },
      ArrowRight: { field: "roll", value: -1 },
      NumpadEnter: { field: "roll", value: 1 },
      KeyR: { field: "thrust", value: 1 },
    };

    // Write the value of a key into the command envelope (commandsRef).
    const setField = (code: string, value: number) => {
      const mapped = TEST_KEYMAP[code];

      // Update the command envelope: copy the current commands and overwrite the field with the new value.
      // Writing the ref is enough: each Thruster's useFrame reads ctlRef.current every frame and lights its plume by itself.
      if (mapped) commandsRef.current = { ...commandsRef.current, [mapped.field]: value };
    };

    // Keyboard events keydown, set the command value to ±1
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat) return;
      if (TEST_KEYMAP[event.code]) event.preventDefault();
      setField(event.code, TEST_KEYMAP[event.code]?.value ?? 0);
    };

    // Keyboard events keyup, set the command value to 0
    const onKeyUp = (event: KeyboardEvent) => setField(event.code, 0);

    // Window blur: reset all commands to 0
    const onBlur = () => {
      for (const { field } of Object.values(TEST_KEYMAP)) commandsRef.current = { ...commandsRef.current, [field]: 0 };
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
      onBlur(); // leaving test mode: all commands back to 0
    };
  }, [testMode, commandsRef]);

  // POST the placed nozzles to the dev-only route, which rewrites RCS_NOZZLES in the ship file.
  const handleSave = async () => {
    if (!canSave) return;
    if (!window.confirm(`Enregistrer ${nozzlePoints.length} tuyères dans ${shipId} ?`)) return;
    const response = await fetch("/api/ship-editor/save", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ shipId, nozzles: nozzlePoints }),
    });
    const result = await response.json();
    setSaveStatus(response.ok ? `enregistré : ${result.count} tuyères` : `erreur : ${result.error ?? response.status}`);
    // After a successful save the modifications are validated: the ship STAYS selected and
    // the tool stays active — deselecting is done manually with the toggle button (now
    // clickable, since hasUnsavedChanges is back to false).
    if (response.ok) setHasUnsavedChanges(false);
  };

  // Cancel changes: ask first, then restore the ship's ORIGINAL nozzle table (only the
  // nozzles placed this session are dropped, not the existing ones). The ship STAYS
  // selected and the active tool stays active: only the modifications are reverted.
  const handleCancel = () => {
    if (!window.confirm(`Annuler les modifications sur ${shipId} ? Les tuyères posées cette session seront supprimées.`)) return;
    setNozzlePoints(NOZZLE_TABLES[shipId] ? [...NOZZLE_TABLES[shipId]] : []);
    setSelectedNozzleIndex(null);
    setHidden3DNozzlesIds([]);
    setSaveStatus(null);
    setHasUnsavedChanges(false);
  };

  return {
    nozzlePoints,
    setNozzlePoints,
    selectedNozzleIndex,
    setSelectedNozzleIndex,
    selectedNozzle,
    hidden3DNozzlesIds,
    setHidden3DNozzlesIds,
    handleSelectedNozzleChange,
    handleResetSelectedNozzlePosition,
    handleResetSelectedNozzleAxes,
    handleDeleteOneNozzle,
    handleDeleteAllNozzles,
    handleHullClick,
    nozzleFrameRef,
    shipLocalFrameRef,
    commandsRef,
    canSave,
    saveStatus,
    hasUnsavedChanges,
    testMode,
    handleToggleTestMode,
    handleSave,
    handleCancel,
  };
}
