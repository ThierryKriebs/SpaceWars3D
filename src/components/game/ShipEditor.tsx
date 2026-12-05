"use client";

// ShipEditor.tsx — the /ship-editor dev stage: one ship seen from above (top-down camera),
// with a 2D selector (◀ ▶) to browse the registry. Click on the hull logs the 3D point
// (raycast); placing markers comes in a later step.
// WebGL never renders on the server: loaded by app/ship-editor/page.tsx with dynamic(..., { ssr: false }).
import { Suspense, useEffect, useRef, useState } from "react";
import { Canvas, useThree, type ThreeEvent } from "@react-three/fiber";
import type { Group } from "three";
import { modelRegistry } from "./Entities";
import { makeShipCommands, type RcsNozzle, type Vec3 } from "./models/ships/shared/ThrusterKit";

// All editable ships = the registry keys (the selector below browses this list).
const SHIP_IDS = Object.keys(modelRegistry);

// The six editor views, named after the SHIP sides (game ship frame: bow = -Z, stern = +Z,
// up = +Y, left = -X, right = +X — see Interceptor/ShiftDart "nose pointing forward (-z)"):
// the camera sits on that side of the ship and looks at the origin.
// The active view will also pick the exhaust axis for future clicks (next step).
type EditorView = "top" | "bottom" | "bow" | "stern" | "left" | "right";

const VIEWS: EditorView[] = ["top", "bottom", "bow", "stern", "left", "right"];

const VIEW_LABELS: Record<EditorView, string> = {
  top: "dessus",
  bottom: "dessous",
  bow: "proue",
  stern: "poupe",
  left: "gauche",
  right: "droite",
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
};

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

// The six dof axes a nozzle set must cover (validation: at least 2 nozzles per axis).
const DOF_AXES = ["trans", "strafe", "lift", "pitch", "yaw", "roll"] as const;

// Display labels only — the contract keys above stay "trans"/"yaw"/... everywhere
// (ShipCommands fields, fires keys, ship tables). The letter is the axis each command
// acts on: transZ = translation along Z, pitchX = rotation around X, etc.
const DOF_AXIS_LABELS: Record<(typeof DOF_AXES)[number], string> = {
  trans: "transZ",
  strafe: "strafeX",
  lift: "liftY",
  pitch: "pitchX",
  yaw: "yawY",
  roll: "rollZ",
};

// Move the Canvas camera to the active view and point it at the origin.
function CameraRig({ view }: { view: EditorView }) {
  const { camera } = useThree();
  useEffect(() => {
    camera.position.set(...VIEW_CAMERA_POSITIONS[view]);
    camera.lookAt(0, 0, 0);
  }, [camera, view]);
  return null;
}

export default function ShipEditor() {
  const ctlRef = useRef(makeShipCommands()); // models receive the command envelope; unused here
  const [index, setIndex] = useState(0); // which ship is shown
  const [view, setView] = useState<EditorView>("top"); // active camera view (dessus/dessous/proue/poupe/gauche/droite)
  const shipId = SHIP_IDS[index];
  const Model = modelRegistry[shipId];
  // Circular navigation: setIndex((i) => ...) receives the CURRENT index from React.
  const prev = () => setIndex((i) => (i > 0 ? i - 1 : SHIP_IDS.length - 1));
  const next = () => setIndex((i) => (i < SHIP_IDS.length - 1 ? i + 1 : 0));
  
  const shipLocalFrameRef = useRef<Group>(null); // group in three is an invisible 3D container it has its own position/rotation/scale
                                                 // applied to all its children (=> ship model)
  
  // Every hull click appends one placed nozzle (full RcsNozzle, ship local frame).
  const [nozzlePoints, setNozzlePoints] = useState<RcsNozzle[]>([]);

  // 6-axis coverage: saving stays disabled until every dof axis has at least 2 nozzles.
  const axisCounts = DOF_AXES.map((axis) => nozzlePoints.filter((n) => n.fires[axis] !== undefined).length);
  const canSave = nozzlePoints.length > 0 && axisCounts.every((count) => count >= 2);
  const [saveStatus, setSaveStatus] = useState<string | null>(null);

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
  };

  // Click on the hull (coque): r3f raycasts the click, e.point is the exact 3D intersection.
  const handleHullClick = (event: ThreeEvent<PointerEvent>) => {
    const worldPoint = event.point; // Vector3: world coordinates of the click on the hull

    // Convert the world point to the ship's local frame (the group we move/rotate)
    const localPoint = shipLocalFrameRef.current?.worldToLocal(worldPoint.clone()); // ship local frame
    if (localPoint) {
      const pos: Vec3 = [localPoint.x, localPoint.y, localPoint.z];
      // Exhaust = axis of the active view, blowing from the camera side toward the ship
      // (already in the ship frame — the views are defined in that frame).
      const exhaust = VIEW_EXHAUSTS[view];
      const newNozzle: RcsNozzle = { id: `nozzle-${nozzlePoints.length + 1}`, pos, exhaust, fires: determineFiresTranslationAndRotation(pos, exhaust) };
      setNozzlePoints((prevPoints) => [...prevPoints, newNozzle]);
      console.log(
        "[ShipEditor] click world=" + worldPoint.toArray().map((coord) => coord.toFixed(3)),
        "pos=" + pos.map((coord) => coord.toFixed(3)),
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
            <Model ctlRef={ctlRef} />
            {/* red marker sphere at each placed nozzle point (inside the ship-frame group) */}
            {nozzlePoints.map((nozzle, pointIndex) => (
              <mesh key={pointIndex} position={nozzle.pos}>
                <sphereGeometry args={[0.06, 12, 12]} />
                <meshBasicMaterial color="#ff3333" />
              </mesh>
            ))}
          </group>
        </Suspense>
      </Canvas>
      {/* 2D overlay: ship selector (top bar) */}
      <div className="absolute inset-x-0 top-8 flex items-center justify-center gap-6 p-4 text-zinc-100">
        <button onClick={prev} className="rounded border border-zinc-700 px-4 py-2 text-2xl hover:bg-zinc-800" aria-label="Vaisseau précédent">
          ◀
        </button>
        <span className="w-40 text-center text-xl font-bold tracking-widest">{shipId}</span>
        <button onClick={next} className="rounded border border-zinc-700 px-4 py-2 text-2xl hover:bg-zinc-800" aria-label="Vaisseau suivant">
          ▶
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
            <option key={viewName} value={viewName}>
              {VIEW_LABELS[viewName]}
            </option>
          ))}
        </select>
      </div>
      {/* bottom-left panel: placed nozzles (pos + exhaust in the ship frame), to read and copy */}
      <div className="absolute bottom-0 left-0 max-h-64 overflow-y-auto p-4 font-mono text-xs text-zinc-300">
        {nozzlePoints.length === 0 ? (
          <span className="text-zinc-500">aucune tuyère posée — clique sur la coque</span>
        ) : (
          <ul>
            {nozzlePoints.map((nozzle, pointIndex) => (
              <li key={pointIndex}>
                {nozzle.id} pos [{nozzle.pos.map((coord) => coord.toFixed(3)).join(", ")}] — exhaust [
                {nozzle.exhaust.map((coord) => coord.toFixed(3)).join(", ")}] — fires{" "}
                {Object.entries(nozzle.fires)
                  .map(([axis, sign]) => `${axis}:${sign}`)
                  .join(" ")}
              </li>
            ))}
            {/* 6-axis coverage check: at least 2 nozzles per axis */}
            <li className="mt-2 text-zinc-400">
              {DOF_AXES.map((axis, axisIndex) => `${DOF_AXIS_LABELS[axis]} ${axisCounts[axisIndex]}/2${axisCounts[axisIndex] >= 2 ? " OK" : " missing"}`).join(" | ")}
            </li>
          </ul>
        )}
      </div>
      {/* bottom-right: save button — disabled until every dof axis has at least 2 nozzles */}
      <div className="absolute bottom-0 right-0 p-4 text-sm text-zinc-100">
        <button
          onClick={handleSave}
          disabled={!canSave}
          title={canSave ? "écrire la table RCS_NOZZLES dans le fichier du vaisseau" : "il faut au moins 2 tuyères par axe (voir panneau)"}
          className="rounded border border-zinc-700 bg-zinc-900 px-4 py-2 hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40"
        >
          enregistrer
        </button>
        {saveStatus && <div className="mt-2 text-xs text-zinc-400">{saveStatus}</div>}
      </div>
    </>
  );
}
