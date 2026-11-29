"use client";

// ShipPreview.tsx — a small standalone 3D stage showing one ship model inside a menu
// (used by MainMenu's ship selection). It lives in components/game/ because it is 3D
// rendering, and it is loaded by the menu with dynamic(..., { ssr: false }):
// WebGL never renders on the server. The model slowly turns on itself (turntable).
import { Suspense, useEffect, useRef, type ReactNode } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import type { Group } from "three";
import { modelRegistry } from "./Entities";
import { makeShipCommands } from "./models/ships/shared/ThrusterKit";

// Slow turntable speed (rad/s) for the menu preview — the ship rotates on itself.
const PREVIEW_ROTATION_SPEED = 0.4;
// Ships are modeled at gameplay scale (~4-6 units long): shrink them inside the preview
// so the whole ship is visible in the window at once.
const PREVIEW_SCALE = 0.95;

// Turntable — wraps the model in a scaled group and rotates it slowly, once per rendered frame.
function Turntable({ children }: { children: ReactNode }) {
  const ref = useRef<Group>(null);
  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.y += PREVIEW_ROTATION_SPEED * dt;
  });
  return (
    <group ref={ref} scale={PREVIEW_SCALE}>
      {children}
    </group>
  );
}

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
      <Turntable>
        {/* GLB models load via useGLTF (suspense): without a boundary the Canvas would crash */}
        <Suspense fallback={null}>
          <Model ctlRef={ctlRef} />
        </Suspense>
      </Turntable>
    </Canvas>
  );
}
