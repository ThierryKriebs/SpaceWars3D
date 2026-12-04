// The ShiftSimple mockup (the "pencil" placeholder ship) — pure visuals, no logic (models/ decide nothing).
import { useMemo, type MutableRefObject } from "react";

import { Thruster, type RcsNozzle, type ShipCommands, type ThrusterRegistry } from "./shared/ThrusterKit";

// Nozzle table of this ship, placed via /ship-editor and written back by the dev save route
// (standard: declared under the name RCS_NOZZLES, never exported, always the same name).
const RCS_NOZZLES: RcsNozzle[] = [];

export function ShiftSimple({ ctlRef }: { ctlRef: MutableRefObject<ShipCommands> }) {
  const registry = useMemo<ThrusterRegistry>(() => new Map(), []);
  return (
    <group>
      {/* nose cone, pointing forward (-z) */}
      <mesh position={[0, 0, -1.5]} rotation={[-Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.4, 1.5, 8]} />
        <meshStandardMaterial color="#99aabb" />
      </mesh>
      {/* fuselage, stretched along z */}
      <mesh position={[0, 0, 0.5]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.4, 0.4, 3, 8]} />
        <meshStandardMaterial color="#667788" />
      </mesh>
      {/* RCS nozzles from the table, driven by the command envelope (ctlRef) */}
      {RCS_NOZZLES.map((n) => (
        <Thruster key={n.id} nozzle={n} ctlRef={ctlRef} registry={registry} />
      ))}
    </group>
  );
}
