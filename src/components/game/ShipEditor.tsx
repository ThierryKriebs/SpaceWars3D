"use client";

// ShipEditor.tsx — the /ship-editor dev stage. Step 1: show the FIRST ship of the
// registry, seen from above (top-down camera). No interaction yet — a ship selector
// submenu and click-to-place will come in later steps.
// WebGL never renders on the server: loaded by app/ship-editor/page.tsx with dynamic(..., { ssr: false }).
import { Suspense, useEffect, useRef } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { modelRegistry } from "./Entities";
import { makeShipCommands } from "./models/ships/shared/ThrusterKit";

// The first ship of the registry is the one edited for now (a selector submenu comes later).
const SHIP_ID = Object.keys(modelRegistry)[0];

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
  const Model = modelRegistry[SHIP_ID];
  return (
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
        <Model ctlRef={ctlRef} />
      </Suspense>
    </Canvas>
  );
}
