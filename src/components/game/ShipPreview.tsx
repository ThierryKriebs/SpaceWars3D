"use client";

// ShipPreview.tsx — a small standalone 3D stage showing one ship model inside a menu
// (used by MainMenu's ship selection). It lives in components/game/ because it is 3D
// rendering, and it is loaded by the menu with dynamic(..., { ssr: false }):
// WebGL never renders on the server. Static for now: the model is shown as-is.
import { useEffect, useRef } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { modelRegistry } from "./Entities";
import { makeShipCommands } from "./models/ships/shared/ThrusterKit";

// Point the Canvas camera at the origin once mounted.
function LookAtOrigin() {
  const { camera } = useThree();
  useEffect(() => {
    camera.lookAt(0, 0, 0);
  }, [camera]);
  return null;
}

export default function ShipPreview({ shipId, onSelect }: { shipId: string; onSelect?: () => void }) {
  const ctlRef = useRef(makeShipCommands()); // models receive the command envelope; unused here
  const Model = modelRegistry[shipId] ?? modelRegistry["shift-dart"];
  return (
    // onClick/className land on the Canvas wrapper div: clicking the 3D model selects the ship.
    <Canvas
      camera={{ position: [3.2, 1.8, -4.5], fov: 45 }}
      style={{ width: "100%", height: "100%" }}
      onClick={onSelect}
      className="cursor-pointer"
    >
      <LookAtOrigin />
      <ambientLight intensity={0.6} />
      <directionalLight position={[5, 8, -6]} intensity={1.4} />
      <Model ctlRef={ctlRef} />
    </Canvas>
  );
}
