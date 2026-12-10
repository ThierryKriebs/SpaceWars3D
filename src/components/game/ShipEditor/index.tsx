"use client";

// ShipEditor.tsx — the /ship-editor dev stage: one ship seen from above (top-down camera),
// with a 2D selector (◀ ▶) to browse the registry. Click on the hull logs the 3D point
// (raycast); placing markers comes in a later step.
// WebGL never renders on the server: loaded by app/ship-editor/page.tsx with dynamic(..., { ssr: false }).
import { Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import type { Group } from "three";
import { modelRegistry } from "../Entities";
import { makeShipCommands, type NozzleFrame, type RcsNozzle, type ShipCommands, type Vec3 } from "../models/ships/shared/ThrusterKit";
import { RCS_NOZZLES as interceptorNozzles, NOZZLE_FRAME as interceptorFrame } from "../models/ships/Interceptor";
import { RCS_NOZZLES as luminaNozzles, NOZZLE_FRAME as luminaFrame } from "../models/ships/Lumina";
import { RCS_NOZZLES as shiftDartNozzles, NOZZLE_FRAME as shiftDartFrame } from "../models/ships/ShiftDart";
import { RCS_NOZZLES as shiftSimpleNozzles, NOZZLE_FRAME as shiftSimpleFrame } from "../models/ships/ShiftSimple";
import NozzlePanel, { DOF_AXES } from "./NozzlePanel";
import NozzleInspector from "./NozzleInspector";

import AxisIndicator from "./AxisIndicator";

// All editable ships = the registry keys (the selector below browses this list).
const SHIP_IDS = Object.keys(modelRegistry);

// Existing nozzle table of each ship, read from the exported RCS_NOZZLES of its file.
const NOZZLE_TABLES: Record<string, RcsNozzle[]> = {
  "shift-simple": shiftSimpleNozzles,
  "shift-dart": shiftDartNozzles,
  interceptor: interceptorNozzles,
  lumina: luminaNozzles,
};

// Uniform contract: every ship exports its own NOZZLE_FRAME (the transform of the inner
// group that carries hull AND nozzles). The editor's markers AND click coordinates use
// the SAME transform, so they sit exactly on the orifices.
const NOZZLE_FRAMES: Record<string, NozzleFrame> = {
  "shift-simple": shiftSimpleFrame,
  "shift-dart": shiftDartFrame,
  interceptor: interceptorFrame,
  lumina: luminaFrame,
};

// The six editor views, named after the SHIP sides (game ship frame: bow = -Z, stern = +Z,
// up = +Y, left = -X, right = +X — see Interceptor/ShiftDart "nose pointing forward (-z)"):
// the camera sits on that side of the ship and looks at the origin.
// The active view will also pick the exhaust axis for future clicks (next step).
export type EditorView = "top" | "bottom" | "bow" | "stern" | "left" | "right" | "game";

const VIEWS: EditorView[] = ["top", "bottom", "bow", "stern", "left", "right", "game"];

const VIEW_LABELS: Record<EditorView, string> = {
  top: "dessus",
  bottom: "dessous",
  bow: "proue",
  stern: "poupe",
  left: "gauche",
  right: "droite",
  game: "jeu (simulation)",
};

// Camera position per view. The tiny 0.01 offset on the other axes avoids the
// degenerate lookAt when the view direction is exactly parallel to camera.up.
const VIEW_CAMERA_POSITIONS: Record<EditorView, [number, number, number]> = {
  top: [0, 10, 0.01],
  bottom: [0, -10, 0.01],
  bow: [0, 0.01, -10],
  stern: [0, 0.01, 10],
  left: [-10, 0.01, 0],
  right: [10, 0.01, 0],
  game: [0, 3, 8], // chase view behind the ship, like in /play (ship does not move in the editor)
};

// Exhaust direction per view, in the SHIP frame: the gas blows from the camera side
// toward the ship — i.e. the opposite of the camera position, which is the view axis.
const VIEW_EXHAUSTS: Record<EditorView, Vec3> = {
  top: [0, 1, 0],
  bottom: [0, -1, 0],
  bow: [0, 0, -1],
  stern: [0, 0, 1],
  left: [-1, 0, 0],
  right: [1, 0, 0],
  game: [0, 0, 1], // unused: hull clicks are disabled in game view
};

// Click this close (nozzle-frame units) to an existing nozzle selects it instead of
// stacking a new nozzle on top of it.
const NOZZLE_CLICK_RADIUS = 0.15;

// Default fires of a placed nozzle, from plain geometry rules (ship frame).
// The gas blows along `exhaustDirection`, so the ship is pushed along F = -exhaustDirection.
// A nozzle serves a TRANSLATION (the axis of F) and possibly a ROTATION.
// A force applied off-center rotates the ship around the axis perpendicular to both the
// force direction and the lever arm. Sign = push direction x lever position.
function determineFiresTranslationAndRotation(nozzlePosition: Vec3, exhaustDirection: Vec3): RcsNozzle["fires"] {
  const [positionX, positionY, positionZ] = nozzlePosition;
  const [exhaustX, exhaustY, exhaustZ] = exhaustDirection;
  
  // Force on the ship = opposite of the gas ejection.
  const forceX = -exhaustX;
  const forceY = -exhaustY;
  const forceZ = -exhaustZ;
  
  // Sign of a value: +1 or -1 once above the noise threshold, undefined below — never 0.
  // Threshold 0.01: a real click point carries tiny off-axis components (~0.001) that
  // must NOT create phantom rotation axes. Translation forces are exactly ±1, unaffected.
  const axisSign = (value: number): 1 | -1 | undefined => (Math.abs(value) > 0.01 ? (value > 0 ? 1 : -1) : undefined);
  
  const fires: RcsNozzle["fires"] = {};
  
  // Translation: the axis the ship is pushed along (forward = -Z, right = +X, up = +Y).
  const trans = axisSign(-forceZ); // pushed toward -Z = forward = trans +1
  if (trans !== undefined) fires.trans = trans;
  const strafe = axisSign(forceX); // pushed toward +X = right = strafe +1
  if (strafe !== undefined) fires.strafe = strafe;
  const lift = axisSign(forceY); // pushed toward +Y = up = lift +1
  if (lift !== undefined) fires.lift = lift;
  
  
  // Rotation ownership (simple rule, no overlap): yaw comes from X-force nozzles,
  // pitch and roll from Y-force nozzles, Z-force nozzles are pure translation.
  // Sign = lever arm position x push direction, per axis.
  if (Math.abs(forceX) > 0.01) {
    const yaw = axisSign(positionZ * forceX); // lever in Z x force in X -> rotation around Y
    if (yaw !== undefined) fires.yaw = yaw;
  } else if (Math.abs(forceY) > 0.01) {
    const pitch = axisSign(-positionZ * forceY); // lever in Z x force in Y -> rotation around X
    if (pitch !== undefined) fires.pitch = pitch;
    const roll = axisSign(positionX * forceY); // lever in X x force in Y -> rotation around Z
    if (roll !== undefined) fires.roll = roll;
  }
  // force along Z: pure translation, no rotation.
  return fires;
}

// The six dof axes and their display labels now live in NozzlePanel.tsx (shared by the
// panel and by the coverage check below) — imported at the top of this file.

// Billboard (display board) marker: every frame, orient the group so its local +Z faces the camera,
// compensating the parent (nozzle-frame) transform. The rectangle outline then always
// appears as a full square — in every view and on every ship, whatever its NOZZLE_FRAME.
function CameraFacing({ position, children }: { position: Vec3; children: ReactNode }) {
  const ref = useRef<Group>(null);
  const { camera } = useThree();
  useFrame(() => {
    // billboard: like a road sign, the marker turns each frame to always face the camera
    // Simple protection if the parent from all Nozzle (group NozzleFrameRef) is not mounted yet: skip this frame, the next one will do it.
    const group = ref.current;
    if (!group?.parent) return;

    // The parent (nozzle-frame) transform is applied to the nozzle position, so the marker
    const parentWorldQuat = new THREE.Quaternion();
    
    // Invert the parent world quaternion to cancel its rotation, then apply the camera's quaternion to face the camera.
    group.parent.getWorldQuaternion(parentWorldQuat).invert();
    
    // The marker's quaternion = parent world inverse x camera quaternion.
    group.quaternion.copy(parentWorldQuat).multiply(camera.quaternion);
  });
  return (
    // raycast disabled: markers must never intercept hull clicks (they would add
    // extra intersections and place several nozzles per click)
    <group ref={ref} position={position} raycast={() => null}>
      {children}
    </group>
  );
}

// Move the Canvas camera to the active view and point it at the origin.
function CameraRig({ view }: { view: EditorView }) {
  const { camera } = useThree();
  useEffect(() => {
    camera.position.set(...VIEW_CAMERA_POSITIONS[view]);
    // Game view looks forward (like the in-game chase cam); editor views look at the origin.
    if (view === "game") camera.lookAt(0, 0, -10);
    else camera.lookAt(0, 0, 0);
  }, [camera, view]);
  return null;
}

export default function ShipEditor() {
  const commandsRef = useRef(makeShipCommands()); // command envelope read by the thrusters; test mode writes the keys into it
  const [index, setIndex] = useState(0); // which ship is shown
  const [shipLocked, setShipLocked] = useState(false); // once the button "select this ship" is clicked, the ship can no longer change and nozzles can be placed
  const [view, setView] = useState<EditorView>("top"); // active camera view (dessus/dessous/proue/poupe/gauche/droite)
  const shipId = SHIP_IDS[index];
  const Model = modelRegistry[shipId];
  // Circular navigation: setIndex((i) => ...) receives the CURRENT index from React.
  const prev = () => setIndex((i) => (i > 0 ? i - 1 : SHIP_IDS.length - 1));
  const next = () => setIndex((i) => (i < SHIP_IDS.length - 1 ? i + 1 : 0));
  
  const shipLocalFrameRef = useRef<Group>(null); // group in three is an invisible 3D container it has its own position/rotation/scale
                                                 // applied to all its children (=> ship model)
  const nozzleFrameRef = useRef<Group>(null); // the marker group carries the model's nozzle-frame transform; clicks convert into THIS frame
  
  // Every hull click appends one placed nozzle (full RcsNozzle, ship local frame).
  const [nozzlePoints, setNozzlePoints] = useState<RcsNozzle[]>([]);

  // The selected nozzle turns blue with a double outline in the 3D view (state lives here)
  const [selectedNozzleIndex, setSelectedNozzleIndex] = useState<number | null>(null);

  // The selected nozzle itself (null if none), shown in the right-side inspector panel
  const selectedNozzle = selectedNozzleIndex !== null ? (nozzlePoints[selectedNozzleIndex] ?? null) : null;

  // Inspector edits: replace the selected nozzle with the updated one (pos fields for now)
  const handleSelectedNozzleChange = (updatedNozzle: RcsNozzle) => {
    setNozzlePoints((prev) => prev.map((n, i) => (i === selectedNozzleIndex ? updatedNozzle : n)));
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
    setHidden3DNozzlesIds((prev) => [...prev, ...nozzlePoints.map((n) => n.id)]); // prev => Last state, not the initial state, because the user may have deleted some nozzles already
    setNozzlePoints([]);
    setSelectedNozzleIndex(null);
  };

  // 6-axis coverage: saving stays disabled until every dof axis has at least 2 nozzles.
  const axisCounts = DOF_AXES.map((axis) => nozzlePoints.filter((n) => n.fires[axis] !== undefined).length);
  const canSave = nozzlePoints.length > 0 && axisCounts.every((count) => count >= 2);
  const [saveStatus, setSaveStatus] = useState<string | null>(null);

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


  // Quit to the main menu: full page reload (like PauseMenu, so no editor state survives).
  // Always asks first — unsaved changes would be lost.
  const handleQuit = () => {
    if (!window.confirm("Quitter l'éditeur et revenir au menu principal ? Les modifications non enregistrées seront perdues.")) return;
    window.location.href = "/";
  };

  // Escape also offers to quit (same confirmation as the button).
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.code !== "Escape" || event.repeat) return;
      handleQuit();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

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
    // After a successful save the ship is unlocked: the ◀ ▶ selector re-enables and another ship can be picked.
    if (response.ok) setShipLocked(false);
  };

  // Cancel changes: ask first, then unlock the ship selector and restore the ship's ORIGINAL
  // nozzle table (only the nozzles placed this session are dropped, not the existing ones).
  const handleCancel = () => {
    if (!window.confirm(`Annuler les modifications sur ${shipId} ? Les tuyères posées cette session seront supprimées.`)) return;
    setShipLocked(false);
    setNozzlePoints(NOZZLE_TABLES[shipId] ? [...NOZZLE_TABLES[shipId]] : []);
    setSelectedNozzleIndex(null);
    setHidden3DNozzlesIds([]);
    setSaveStatus(null);
  };

  // Click on the hull (coque): r3f raycasts the click, e.point is the exact 3D intersection.
  // In game view only simulation is allowed: clicks are ignored.
  const handleHullClick = (event: ThreeEvent<PointerEvent>) => {
    if (!shipLocked || view === "game") return; // nozzles only after the ship is selected; game view = simulate only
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
      // Exhaust = axis of the active view, blowing from the camera side toward the ship
      // (already in the ship frame — the views are defined in that frame).
      const exhaust = VIEW_EXHAUSTS[view];
      // Unique id: max numeric suffix among current nozzles + 1 — never collides, even after
      // deletions (a length-based id would reuse an existing id and break React keys).
      const nextNozzleId = Math.max(0, ...nozzlePoints.map((n) => parseInt(n.id.replace("nozzle-", ""), 10) || 0)) + 1;
      // New nozzle defaults to plumeOnly: most ships will be imported GLB models whose hull
      // already has its own orifices — only the gas plume is added, no 3D nozzle hardware.
      const newNozzle: RcsNozzle = { id: `nozzle-${nextNozzleId}`, pos: newNozzlePos, exhaust, fires: determineFiresTranslationAndRotation(newNozzlePos, exhaust), plumeOnly: true };
      setNozzlePoints((prevPoints) => [...prevPoints, newNozzle]);
      setSelectedNozzleIndex(nozzlePoints.length); // the new nozzle is the last one: select it (blue)
      console.log(
        "[ShipEditor] click world=" + worldPoint.toArray().map((coord) => coord.toFixed(3)),
        "pos=" + newNozzlePos.map((coord) => coord.toFixed(3)),
        "exhaust=" + exhaust.map((coord) => coord.toFixed(3))
      );
    }
  };
  return (
    <>
      <Canvas
        // Top-down view: camera straight above the ship. The tiny z offset (0.01) avoids the
        // degenerate lookAt when the view direction is exactly parallel to camera.up.
        camera={{ position: VIEW_CAMERA_POSITIONS.top, fov: 45 }}
        style={{ width: "100vw", height: "100vh" }}
      >
        <CameraRig view={view} />
        <ambientLight intensity={0.6} />
        <directionalLight position={[5, 8, -6]} intensity={1.4} />
        {/* GLB models load via useGLTF (suspense): without a boundary the Canvas would crash */}
        <Suspense fallback={null}>
          {/* the group catches clicks on the hull meshes (pointer events bubble up to it) */}
          <group ref={shipLocalFrameRef} onPointerDown={handleHullClick}>
            <Model ctlRef={commandsRef} hiddenNozzleIds={hidden3DNozzlesIds} nozzles3dOverride={nozzlePoints} />
            {/* rectangle OUTLINE around each nozzle (not filled), in the model's own wrapper
                transform so it surrounds the existing black orifice exactly */}
            <group ref={nozzleFrameRef} {...(NOZZLE_FRAMES[shipId] ?? {})}>
              {nozzlePoints.map((nozzle, pointIndex) => {
                const selected = pointIndex === selectedNozzleIndex;
                // Visual marker is lifted slightly outward along the exhaust so the whole
                // rectangle stays above the hull surface (stored pos is NOT changed).
                const lift = 0.02;
                const markerPos: Vec3 = [
                  nozzle.pos[0] + nozzle.exhaust[0] * lift,
                  nozzle.pos[1] + nozzle.exhaust[1] * lift,
                  nozzle.pos[2] + nozzle.exhaust[2] * lift,
                ];
                return (
                  <CameraFacing key={pointIndex} position={markerPos}>
                    {/* Selected marker: double rectangle (two sizes) in blue, the others stay thin red */}
                    {/* raycast disabled on each lineSegments: markers must never intercept hull clicks */}
                    <lineSegments key={selected ? "outer" : "single"} raycast={() => null}>
                      <edgesGeometry args={[new THREE.PlaneGeometry(selected ? 0.26 : 0.18, selected ? 0.26 : 0.18)]} />
                      <lineBasicMaterial color={selected ? "#3399ff" : "#ff3333"} />
                    </lineSegments>
                    {selected && (
                      <lineSegments key="inner" raycast={() => null}>
                        <edgesGeometry args={[new THREE.PlaneGeometry(0.18, 0.18)]} />
                        <lineBasicMaterial color="#3399ff" />
                      </lineSegments>
                    )}
                  </CameraFacing>
                );
              })}
            </group>
          </group>
        </Suspense>
      </Canvas>
      {/* back to main menu (top-left): full page reload, like PauseMenu, so no editor state survives.
          z-10: the ship-selector bar (inset-x-0 top-8) spans the full width and is later in the DOM —
          without z-10 it would cover this button and eat its clicks. */}
      <div className="absolute left-0 top-8 z-10 p-4">
        <button
          onClick={handleQuit}
          className="rounded border border-zinc-700 bg-zinc-900 px-4 py-2 text-sm text-zinc-100 hover:bg-zinc-800"
        >
          menu principal
        </button>
      </div>
      {/* 2D overlay: ship selector (top bar) */}
      <div className="absolute inset-x-0 top-8 flex items-center justify-center gap-6 p-4 text-zinc-100">
        <button onClick={prev} disabled={shipLocked} className="rounded border border-zinc-700 px-4 py-2 text-2xl hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40" aria-label="Vaisseau précédent">
          ◀
        </button>
        <span className="w-40 text-center text-xl font-bold tracking-widest">{shipId}</span>
        <button onClick={next} disabled={shipLocked} className="rounded border border-zinc-700 px-4 py-2 text-2xl hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40" aria-label="Vaisseau suivant">
          ▶
        </button>
        <button
          // Selecting the ship also preselects the first nozzle (index 0)
          onClick={() => {
            setShipLocked(true);
            setSelectedNozzleIndex(0);
          }}
          disabled={shipLocked}
          title={shipLocked ? "vaisseau verrouillé" : "verrouiller ce vaisseau pour poser des tuyères"}
          className={`rounded border px-4 py-2 text-sm hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40 ${shipLocked ? "border-green-500 bg-green-900 text-green-200" : "border-zinc-700 bg-zinc-900"}`}
        >
          {shipLocked ? "vaisseau sélectionné" : "sélectionner ce vaisseau"}
        </button>
      </div>
      {/* view selector (top-right): dropdown of the six ship-side views — the active view
          sets the camera and, in a later step, the exhaust axis of newly placed nozzles */}
      <div className="absolute right-0 top-8 p-4 text-sm text-zinc-100">
        <label htmlFor="view-select" className="mb-1 block text-xs text-zinc-400">
          sélectionner la vue
        </label>
        <select
          id="view-select"
          value={view}
          onChange={(event) => setView(event.target.value as EditorView)}
          className="rounded border border-zinc-700 bg-zinc-900 px-3 py-1 hover:bg-zinc-800"
        >
          {VIEWS.map((viewName) => (
            <option key={viewName} value={viewName} disabled={viewName === "game" && !testMode}>
              {VIEW_LABELS[viewName]}
            </option>
          ))}
        </select>
      </div>
      {/* bottom-left panel: delegated to the child component NozzlePanel (own file in this folder) */}
      <NozzlePanel
        nozzles={nozzlePoints}
        selectedIndex={selectedNozzleIndex}
        shipLocked={shipLocked}
        onSelect={setSelectedNozzleIndex}
        actions={{
          onDelete: handleDeleteOneNozzle,
          onDeleteAll: handleDeleteAllNozzles,
          testMode,
          onToggleTestMode: handleToggleTestMode,
          onCancel: handleCancel,
          onSave: handleSave,
          canSave,
          saveStatus,
        }}
      />
      {/* right-side inspector panel: always visible, follows the selected nozzle */}
      <NozzleInspector nozzle={selectedNozzle} hasNozzles={nozzlePoints.length > 0} shipLocked={shipLocked} onChange={handleSelectedNozzleChange} onResetPosition={handleResetSelectedNozzlePosition} onResetAxes={handleResetSelectedNozzleAxes} onDelete={() => { if (selectedNozzleIndex !== null) handleDeleteOneNozzle(selectedNozzleIndex); }} />
      {/* orientation gizmo: ship axes as seen on screen in the active view */}
      <AxisIndicator view={view} />
    </>
  );
}
