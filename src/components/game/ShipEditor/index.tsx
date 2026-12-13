"use client";

// ShipEditor.tsx — the /ship-editor dev stage: one ship seen from above (top-down camera),
// with a 2D selector (◀ ▶) to browse the registry. Click on the hull logs the 3D point
// (raycast); placing markers comes in a later step.
// WebGL never renders on the server: loaded by app/ship-editor/page.tsx with dynamic(..., { ssr: false }).
import { Suspense, useEffect, useRef, useState } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import type { Group } from "three";
import { modelRegistry } from "../Entities";
import { makeShipCommands, type ShipCommands } from "../models/ships/shared/ThrusterKit";
import { NozzleScene, NozzleTool, useNozzles } from "./nozzlesHandle";
import { ScaleReference, useScale } from "./scaleHandle";

import AxisIndicator from "./AxisIndicator";
import Toolbar from "./Toolbar";
import { TOOLS } from "./tools";
import { VIEWS, VIEW_CAMERA_POSITIONS, VIEW_LABELS, type EditorView } from "./views";

// All editable ships = the registry keys (the selector below browses this list).
const SHIP_IDS = Object.keys(modelRegistry);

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
  const [activeTool, setActiveTool] = useState<string | null>(null); // no tool active at load: click a toolbar button to activate it
  const { referenceModelId } = useScale(); // scale-tool state lives in scaleHandle/useScale.ts; the hub only wires it
  const shipId = SHIP_IDS[index];
  const Model = modelRegistry[shipId];
  // Circular navigation: setIndex((i) => ...) receives the CURRENT index from React.
  const prev = () => setIndex((i) => (i > 0 ? i - 1 : SHIP_IDS.length - 1));
  const next = () => setIndex((i) => (i < SHIP_IDS.length - 1 ? i + 1 : 0));
  
  const shipLocalFrameRef = useRef<Group>(null); // group in three is an invisible 3D container it has its own position/rotation/scale
                                                 // applied to all its children (=> ship model)
  const nozzleFrameRef = useRef<Group>(null); // the marker group carries the model's nozzle-frame transform; clicks convert into THIS frame
  
  // All nozzle state and handlers live in the nozzlesHandle module (useNozzles hook).
  const nozzlesApi = useNozzles({ shipId, view, shipLocked, activeTool, setShipLocked, setView, commandsRef, shipLocalFrameRef, nozzleFrameRef });
  // The hub itself only needs these for the ship selector lock button and the view dropdown.
  const { setSelectedNozzleIndex, testMode, hasUnsavedChanges } = nozzlesApi;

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
          {/* the active tool renders its own 3D scene; with no tool active the hub shows the plain ship */}
          {activeTool === "scale" ? (
            <ScaleReference shipId={shipId} referenceModelId={referenceModelId} view={view} />
          ) : activeTool === "nozzles" ? (
            <NozzleScene api={nozzlesApi} shipId={shipId} />
          ) : (
            <group ref={shipLocalFrameRef}>
              <Model ctlRef={commandsRef} />
            </group>
          )}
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
      {/* vertical toolbar (left edge): visible only once a ship is selected (locked) */}
      {/* with unsaved changes the toolbar is disabled: the tool cannot be switched until save/cancel */}
      {shipLocked && (
        <Toolbar
          tools={TOOLS}
          activeTool={activeTool}
          onSelect={(id) => {
            if (!hasUnsavedChanges) setActiveTool(id);
          }}
          disabled={hasUnsavedChanges}
        />
      )}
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
          onClick={() => {
            if (!shipLocked) {
              setShipLocked(true);
              // Preselect the first nozzle only when the nozzles tool is active
              if (activeTool === "nozzles") setSelectedNozzleIndex(0);
            } else {
              // Deselect: only reachable with no unsaved changes (button is disabled otherwise)
              setShipLocked(false);
            }
          }}
          // Deselect is clickable only with no unsaved modifications (or right after cancel/save reset the flag)
          disabled={shipLocked && hasUnsavedChanges}
          title={shipLocked ? "désélectionner ce vaisseau" : "verrouiller ce vaisseau pour poser des tuyères"}
          className={`rounded border px-4 py-2 text-sm hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40 ${shipLocked ? "border-green-500 bg-green-900 text-green-200" : "border-zinc-700 bg-zinc-900"}`}
        >
          {shipLocked ? "désélectionner le vaisseau" : "sélectionner ce vaisseau"}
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
      {/* active tool's 2D panels — each tool module renders its own panels */}
      {activeTool === "nozzles" && <NozzleTool nozzles={nozzlesApi} shipLocked={shipLocked} />}
      {/* orientation gizmo: ship axes as seen on screen in the active view */}
      <AxisIndicator view={view} />
    </>
  );
}
