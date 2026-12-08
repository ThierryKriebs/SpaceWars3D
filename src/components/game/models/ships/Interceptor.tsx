// The Interceptor mockup — angular light fighter, pure visuals, no logic (models/ decide nothing).
import { useMemo, type MutableRefObject } from "react";

import { Thruster, type NozzleFrame, type RcsNozzle, type ShipCommands, type ThrusterRegistry } from "./shared/ThrusterKit";

// Uniform contract: every ship exports its own NOZZLE_FRAME (empty = nozzle frame = ship frame).
export const NOZZLE_FRAME: NozzleFrame = {};

// Nozzle table of this ship, placed via /ship-editor and written back by the dev save route
// (standard: declared under the name RCS_NOZZLES, never exported, always the same name).
export const RCS_NOZZLES: RcsNozzle[] = [
  { id: "nozzle-1", pos: [0.000, 0.097, -1.000], exhaust: [0.000, 1.000, 0.000], fires: {"lift":-1,"pitch":-1,"roll":-1} },
  { id: "nozzle-2", pos: [0.000, 0.446, 1.313], exhaust: [0.000, 1.000, 0.000], fires: {"lift":-1,"pitch":1} },
  { id: "nozzle-4", pos: [0.000, -0.484, 1.364], exhaust: [0.000, -1.000, 0.000], fires: {"lift":1,"pitch":-1,"roll":1} },
  { id: "nozzle-5", pos: [0.330, -0.010, 0.449], exhaust: [0.000, 0.000, -1.000], fires: {"trans":-1} },
  { id: "nozzle-6", pos: [-0.330, -0.010, 0.449], exhaust: [0.000, 0.000, -1.000], fires: {"trans":-1}, plumeOnly: true },
  { id: "nozzle-7", pos: [-0.450, -0.020, 1.938], exhaust: [0.000, 0.000, 1.000], fires: {"trans":1} },
  { id: "nozzle-8", pos: [0.410, -0.020, 1.938], exhaust: [0.000, 0.000, 1.000], fires: {"trans":1} },
  { id: "nozzle-9", pos: [-1.428, 0.035, 0.878], exhaust: [-1.000, 0.000, 0.000], fires: {"strafe":1,"yaw":-1} },
  { id: "nozzle-10", pos: [1.398, 0.035, 0.878], exhaust: [1.000, 0.000, 0.000], fires: {"strafe":-1,"yaw":1}, plumeOnly: true },
  { id: "nozzle-12", pos: [0.179, 0.003, -0.972], exhaust: [1.000, 0.000, 0.000], fires: {"strafe":-1,"yaw":-1} },
  { id: "nozzle-11", pos: [-0.163, -0.003, -0.973], exhaust: [-1.000, 0.000, 0.000], fires: {"strafe":1,"yaw":1} },
  { id: "nozzle-13", pos: [0.001, -0.111, -0.906], exhaust: [0.000, -1.000, 0.000], fires: {"lift":1,"pitch":1}, plumeOnly: true },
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
