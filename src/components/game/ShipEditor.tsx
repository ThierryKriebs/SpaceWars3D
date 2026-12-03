"use client";

// ShipEditor.tsx — the /ship-editor dev stage: one ship seen from above (top-down camera),
// with a 2D selector (◀ ▶) to browse the registry. Click on the hull logs the 3D point
// (raycast); placing markers comes in a later step.
// WebGL never renders on the server: loaded by app/ship-editor/page.tsx with dynamic(..., { ssr: false }).
import { Suspense, useEffect, useRef, useState } from "react";
import { Canvas, useThree, type ThreeEvent } from "@react-three/fiber";
import type { Group } from "three";
import { modelRegistry } from "./Entities";
import { makeShipCommands, type Vec3 } from "./models/ships/shared/ThrusterKit";

// All editable ships = the registry keys (the selector below browses this list).
const SHIP_IDS = Object.keys(modelRegistry);

// Point the Canvas camera at the origin once mounted.
function LookAtOrigin() {
  const { camera } = useThree();
  useEffect(() => {
    camera.lookAt(0, 0, 0);
  }, [camera]);
  return null;
}

export default function ShipEditor() {
  const ctlRef = useRef(makeShipCommands()); // models receive the command envelope; unused here
  const [index, setIndex] = useState(0); // which ship is shown
  const shipId = SHIP_IDS[index];
  const Model = modelRegistry[shipId];
  // Circular navigation: setIndex((i) => ...) receives the CURRENT index from React.
  const prev = () => setIndex((i) => (i > 0 ? i - 1 : SHIP_IDS.length - 1));
  const next = () => setIndex((i) => (i < SHIP_IDS.length - 1 ? i + 1 : 0));
  
  const shipLocalFrameRef = useRef<Group>(null); // group in three is an invisible 3D container it has its own position/rotation/scale
                                                 // applied to all its children (=> ship model)
  
  // Every hull click appends the clicked point (ship local frame) to the placed-nozzle list.
  const [nozzlePoints, setNozzlePoints] = useState<Vec3[]>([]);

  // Click on the hull: r3f raycasts the click, e.point is the exact 3D intersection.
  const handleHullClick = (event: ThreeEvent<PointerEvent>) => {
    const worldPoint = event.point; // Vector3: world coordinates of the click on the hull

    // Convert the world point to the ship's local frame (the group we move/rotate)
    const localPoint = shipLocalFrameRef.current?.worldToLocal(worldPoint.clone()); // ship local frame
    if (localPoint) setNozzlePoints((prevPoints) => [...prevPoints, [localPoint.x, localPoint.y, localPoint.z]]);
    console.log(
      "[ShipEditor] click world=" + worldPoint.toArray().map((coord) => coord.toFixed(3)),
      "editorLocal=" + (localPoint?.toArray().map((coord) => coord.toFixed(3)) ?? "no ship frame")
    );
  };
  return (
    <>
      <Canvas
        // Top-down view: camera straight above the ship. The tiny z offset (0.01) avoids the
        // degenerate lookAt when the view direction is exactly parallel to camera.up.
        camera={{ position: [0, 10, 0.01], fov: 45 }}
        style={{ width: "100vw", height: "100vh" }}
      >
        <LookAtOrigin />
        <ambientLight intensity={0.6} />
        <directionalLight position={[5, 8, -6]} intensity={1.4} />
        {/* GLB models load via useGLTF (suspense): without a boundary the Canvas would crash */}
        <Suspense fallback={null}>
          {/* the group catches clicks on the hull meshes (pointer events bubble up to it) */}
          <group ref={shipLocalFrameRef} onPointerDown={handleHullClick}>
            <Model ctlRef={ctlRef} />
            {/* red marker sphere at each placed nozzle point (inside the ship-frame group) */}
            {nozzlePoints.map(([x, y, z], pointIndex) => (
              <mesh key={pointIndex} position={[x, y, z]}>
                <sphereGeometry args={[0.06, 12, 12]} />
                <meshBasicMaterial color="#ff3333" />
              </mesh>
            ))}
          </group>
        </Suspense>
      </Canvas>
      {/* 2D overlay: ship selector (top bar) */}
      <div className="absolute inset-x-0 top-0 flex items-center justify-center gap-6 p-4 text-zinc-100">
        <button onClick={prev} className="rounded border border-zinc-700 px-4 py-2 text-2xl hover:bg-zinc-800" aria-label="Vaisseau précédent">
          ◀
        </button>
        <span className="w-40 text-center text-xl font-bold tracking-widest">{shipId}</span>
        <button onClick={next} className="rounded border border-zinc-700 px-4 py-2 text-2xl hover:bg-zinc-800" aria-label="Vaisseau suivant">
          ▶
        </button>
      </div>
      {/* bottom-left panel: placed nozzle points in the ship frame (x, y, z), to read and copy */}
      <div className="absolute bottom-0 left-0 max-h-64 overflow-y-auto p-4 font-mono text-xs text-zinc-300">
        {nozzlePoints.length === 0 ? (
          <span className="text-zinc-500">aucune tuyère posée — clique sur la coque</span>
        ) : (
          <ul>
            {nozzlePoints.map(([x, y, z], pointIndex) => (
              <li key={pointIndex}>
                [{x.toFixed(3)}, {y.toFixed(3)}, {z.toFixed(3)}]
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
