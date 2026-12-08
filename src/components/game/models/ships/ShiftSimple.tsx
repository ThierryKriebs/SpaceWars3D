// The ShiftSimple mockup (the "pencil" placeholder ship) — pure visuals, no logic (models/ decide nothing).
import { useMemo, type MutableRefObject } from "react";

import { Thruster, type NozzleFrame, type RcsNozzle, type ShipCommands, type ThrusterRegistry } from "./shared/ThrusterKit";

// Uniform contract: every ship exports its own NOZZLE_FRAME (empty = nozzle frame = ship frame).
export const NOZZLE_FRAME: NozzleFrame = {};

// Nozzle table of this ship, placed via /ship-editor and written back by the dev save route
// (standard: declared under the name RCS_NOZZLES, never exported, always the same name).
export const RCS_NOZZLES: RcsNozzle[] = [
  { id: "nozzle-1", pos: [-0.018, 0.393, -0.640], exhaust: [0.000, 1.000, 0.000], fires: {"lift":-1,"pitch":-1,"roll":1,"strafe":1,"trans":1,"yaw":1} },
  { id: "nozzle-2", pos: [0.000, -0.400, -0.398], exhaust: [0.000, -1.000, 0.000], fires: {"lift":1,"pitch":1} },
  { id: "nozzle-3", pos: [0.015, 0.020, -2.151], exhaust: [0.000, 0.000, -1.000], fires: {"trans":-1,"pitch":1,"yaw":-1} },
  { id: "nozzle-3", pos: [0.017, 0.022, -1.000], exhaust: [0.000, 0.000, -1.000], fires: {"trans":-1,"pitch":1,"yaw":-1} },
  { id: "nozzle-5", pos: [-0.037, -0.002, 2.000], exhaust: [0.000, 0.000, 1.000], fires: {"trans":1,"pitch":1,"yaw":-1} },
  { id: "nozzle-5", pos: [-0.050, -0.006, -0.750], exhaust: [0.000, 0.000, 1.000], fires: {"trans":1,"pitch":1,"yaw":-1} },
  { id: "nozzle-7", pos: [-0.391, 0.023, -0.045], exhaust: [-1.000, 0.000, 0.000], fires: {"strafe":1,"yaw":-1,"roll":-1} },
  { id: "nozzle-8", pos: [0.398, 0.005, -0.322], exhaust: [1.000, 0.000, 0.000], fires: {"strafe":-1,"yaw":1,"roll":1} },
  { id: "nozzle-10", pos: [0.008, 0.397, 0.703], exhaust: [0.000, 1.000, 0.000], fires: {"lift":-1,"pitch":1} },
  { id: "nozzle-12", pos: [0.299, 0.243, 1.185], exhaust: [0.000, 1.000, 0.000], fires: {"lift":-1,"pitch":1,"roll":-1} },
  { id: "nozzle-13", pos: [0.051, 0.379, -0.206], exhaust: [0.000, 1.000, 0.000], fires: {"lift":-1,"pitch":-1,"roll":-1}, plumeOnly: true },
  { id: "nozzle-14", pos: [-0.059, 0.376, 1.025], exhaust: [0.000, 1.000, 0.000], fires: {"lift":-1,"pitch":1,"roll":1} },
  { id: "nozzle-13", pos: [-0.008, 0.397, 0.156], exhaust: [0.000, 1.000, 0.000], fires: {"lift":-1,"pitch":1}, plumeOnly: true },
  { id: "nozzle-14", pos: [0.101, 0.358, 0.486], exhaust: [0.000, 1.000, 0.000], fires: {"lift":-1,"pitch":1,"roll":-1} },
  { id: "nozzle-15", pos: [0.255, 0.294, 0.855], exhaust: [0.000, 1.000, 0.000], fires: {"lift":-1,"pitch":1,"roll":-1} },
  { id: "nozzle-16", pos: [-0.084, 0.365, 1.499], exhaust: [0.000, 1.000, 0.000], fires: {"lift":-1,"pitch":1,"roll":1} },
  { id: "nozzle-17", pos: [0.337, 0.153, 0.885], exhaust: [0.000, 1.000, 0.000], fires: {"lift":-1,"pitch":1,"roll":-1} },
];

export function ShiftSimple({ ctlRef, hiddenNozzleIds = [], nozzles3dOverride }: { ctlRef: MutableRefObject<ShipCommands>; hiddenNozzleIds?: string[]; nozzles3dOverride?: RcsNozzle[] }) {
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
      {(nozzles3dOverride ?? RCS_NOZZLES).map((n) => (
        <Thruster key={n.id} nozzle={n} ctlRef={ctlRef} registry={registry} hidden={hiddenNozzleIds.includes(n.id)} />
      ))}
    </group>
  );
}
