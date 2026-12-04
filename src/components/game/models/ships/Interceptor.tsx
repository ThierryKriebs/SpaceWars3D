// The Interceptor mockup — angular light fighter, pure visuals, no logic (models/ decide nothing).
import { useMemo, type MutableRefObject } from "react";

import { Thruster, type RcsNozzle, type ShipCommands, type ThrusterRegistry } from "./shared/ThrusterKit";

// Nozzle table of this ship, placed via /ship-editor and written back by the dev save route
// (standard: declared under the name RCS_NOZZLES, never exported, always the same name).
const RCS_NOZZLES: RcsNozzle[] = [];

export function Interceptor({ ctlRef }: { ctlRef: MutableRefObject<ShipCommands> }) {
  const registry = useMemo<ThrusterRegistry>(() => new Map(), []);
  return (
    <group>
      {/* nose spike, pointing forward (-z) */}
      <mesh position={[0, 0, -2.2]} rotation={[-Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.18, 1.6, 4]} />
        <meshStandardMaterial color="#ccd6e0" />
      </mesh>
      {/* delta fuselage (4-sided cone = diamond cross-section) */}
      <mesh position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.55, 3.2, 4]} />
        <meshStandardMaterial color="#8899aa" />
      </mesh>
      {/* swept wings */}
      <mesh position={[-1.4, 0, 0.9]} rotation={[0, 0, 0.5]}>
        <boxGeometry args={[1.6, 0.06, 0.9]} />
        <meshStandardMaterial color="#77879a" />
      </mesh>
      <mesh position={[1.4, 0, 0.9]} rotation={[0, 0, -0.5]}>
        <boxGeometry args={[1.6, 0.06, 0.9]} />
        <meshStandardMaterial color="#77879a" />
      </mesh>
      {/* twin engine blocks at the back (+z) */}
      <mesh position={[-0.45, 0, 1.7]}>
        <cylinderGeometry args={[0.22, 0.26, 0.8, 8]} />
        <meshStandardMaterial color="#556474" />
      </mesh>
      <mesh position={[0.45, 0, 1.7]}>
        <cylinderGeometry args={[0.22, 0.26, 0.8, 8]} />
        <meshStandardMaterial color="#556474" />
      </mesh>
      {/* cockpit bubble */}
      <mesh position={[0, 0.28, -0.4]}>
        <sphereGeometry args={[0.28, 8, 8]} />
        <meshStandardMaterial color="#223344" />
      </mesh>
      {/* RCS nozzles from the table, driven by the command envelope (ctlRef) */}
      {RCS_NOZZLES.map((n) => (
        <Thruster key={n.id} nozzle={n} ctlRef={ctlRef} registry={registry} />
      ))}
    </group>
  );
}
