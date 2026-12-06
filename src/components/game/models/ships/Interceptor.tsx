// The Interceptor mockup — angular light fighter, pure visuals, no logic (models/ decide nothing).
import { useMemo, type MutableRefObject } from "react";

import { Thruster, type NozzleFrame, type RcsNozzle, type ShipCommands, type ThrusterRegistry } from "./shared/ThrusterKit";

// Uniform contract: every ship exports its own NOZZLE_FRAME (empty = nozzle frame = ship frame).
export const NOZZLE_FRAME: NozzleFrame = {};

// Nozzle table of this ship, placed via /ship-editor and written back by the dev save route
// (standard: declared under the name RCS_NOZZLES, never exported, always the same name).
export const RCS_NOZZLES: RcsNozzle[] = [
  { id: "nozzle-1", pos: [-0.009, 0.420, 0.897], exhaust: [0.000, 1.000, 0.000], fires: {"lift":-1,"pitch":1} },
  { id: "nozzle-2", pos: [-0.045, -0.354, 0.724], exhaust: [0.000, -1.000, 0.000], fires: {"lift":1,"pitch":-1,"roll":-1} },
  { id: "nozzle-3", pos: [-0.007, 0.041, -2.577], exhaust: [0.000, 0.000, -1.000], fires: {"trans":-1} },
  { id: "nozzle-3", pos: [-0.008, 0.046, -1.285], exhaust: [0.000, 0.000, -1.000], fires: {"trans":-1} },
  { id: "nozzle-3", pos: [-0.009, 0.049, -0.545], exhaust: [0.000, 0.000, -1.000], fires: {"trans":-1} },
  { id: "nozzle-6", pos: [0.436, 0.051, 1.932], exhaust: [0.000, 0.000, 1.000], fires: {"trans":1} },
  { id: "nozzle-6", pos: [0.454, 0.052, 1.600], exhaust: [0.000, 0.000, 1.000], fires: {"trans":1} },
  { id: "nozzle-8", pos: [-0.288, 0.014, 0.154], exhaust: [-1.000, 0.000, 0.000], fires: {"strafe":1,"yaw":1} },
  { id: "nozzle-9", pos: [0.305, 0.023, 0.307], exhaust: [1.000, 0.000, 0.000], fires: {"strafe":-1,"yaw":-1} },
  { id: "nozzle-10", pos: [0.018, 0.259, 0.014], exhaust: [0.000, 1.000, 0.000], fires: {"lift":-1,"pitch":1,"roll":-1} },
];

export function Interceptor({ ctlRef, hiddenNozzleIds = [], nozzles3dOverride }: { ctlRef: MutableRefObject<ShipCommands>; hiddenNozzleIds?: string[]; nozzles3dOverride?: RcsNozzle[] }) {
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
      {(nozzles3dOverride ?? RCS_NOZZLES).map((n) => (
        <Thruster key={n.id} nozzle={n} ctlRef={ctlRef} registry={registry} hidden={hiddenNozzleIds.includes(n.id)} />
      ))}
    </group>
  );
}
