import { useMemo, type MutableRefObject } from "react";
import { useGLTF } from "@react-three/drei";
import { Thruster, type NozzleFrame, type RcsNozzle, type ShipCommands, type ThrusterRegistry } from "./shared/ThrusterKit";

// The Lumina mockup — external GLB (Meshy "Lumina Voyager"), pure visuals, no logic
// (models/ decide nothing). Served from /public/models/ like every static asset.
// The GLB is authored nose-first toward -X (seen in game). Ships in this game point
// toward -Z, so LUMINA_YAW turns -X onto -Z (rotation.y = -PI/2 maps (-1,0) -> (0,-1)).
// Raw size is ~1.9 x 0.5 x 1.4 units — LUMINA_SCALE brings it to gameplay scale
// (~4 units, like ShiftSimple).
export const LUMINA_SCALE = 2.2;
export const LUMINA_YAW = -Math.PI / 2;

// Uniform contract: every ship exports its own NOZZLE_FRAME — the wrapper group below
// applies it to hull AND thrusters, and the ship editor applies the SAME transform to
// its markers and click coordinates.
export const NOZZLE_FRAME: NozzleFrame = { scale: LUMINA_SCALE, rotation: [0, LUMINA_YAW, 0] };

// The Lumina nozzle table — GLB LOCAL units (the wrapper group below applies
// LUMINA_SCALE/LUMINA_YAW to the thrusters exactly like to the hull). Axes in this space:
// nose -X, tail +X, up +Y, and GLB +Z = ship's left. exhaust = gas ejection direction
// (force on the ship = -exhaust). One line per nozzle, rendered by the shared <Thruster/>.
// Standard (ship-editor save route): every ship declares its nozzle table under
// the name RCS_NOZZLES (never exported, always the same name).
export const RCS_NOZZLES: RcsNozzle[] = [
  // main engines at the tail (x ~0.9, the two side orifices z +-0.2 — no center one)
  { id: "main-R", pos: [0.9, 0.05, -0.2], exhaust: [1, 0, 0], fires: { trans: 1 }, plumeOnly: true },
  { id: "main-L", pos: [0.9, 0.05, 0.2], exhaust: [1, 0, 0], fires: { trans: 1 }, plumeOnly: true },
  // bow brakes glued to the nose cone (gas forward -> force toward the tail)
  { id: "brake-R", pos: [-0.88, -0.08, -0.08], exhaust: [-1, 0, 0], fires: { trans: -1 }, plumeOnly: true },
  { id: "brake-L", pos: [-0.88, -0.08, 0.08], exhaust: [-1, 0, 0], fires: { trans: -1 }, plumeOnly: true },
  // pitch/yaw mirror pairs at nose and tail (parasitic components cancel -> pure torque).
  // Nose section is low (y -0.20..0.00 at x -0.8): nozzles at y -0.02 / -0.18 so they touch the hull.
  { id: "nose-R-T", pos: [-0.8, -0.02, -0.14], exhaust: [0.14, 0.78, -0.61], fires: { yaw: 1, pitch: -1 }, plumeOnly: true },
  { id: "nose-R-B", pos: [-0.8, -0.18, -0.14], exhaust: [0.14, -0.78, -0.61], fires: { yaw: 1, pitch: 1 }, plumeOnly: true },
  { id: "nose-L-T", pos: [-0.8, -0.02, 0.14], exhaust: [0.14, 0.78, 0.61], fires: { yaw: -1, pitch: -1 }, plumeOnly: true },
  { id: "nose-L-B", pos: [-0.8, -0.18, 0.14], exhaust: [0.14, -0.78, 0.61], fires: { yaw: -1, pitch: 1 }, plumeOnly: true },
  { id: "tail-R-T", pos: [0.68, 0.15, -0.12], exhaust: [-0.14, 0.78, -0.61], fires: { pitch: 1, yaw: -1 }, plumeOnly: true },
  { id: "tail-R-B", pos: [0.68, -0.15, -0.12], exhaust: [-0.14, -0.78, -0.61], fires: { pitch: -1, yaw: -1 }, plumeOnly: true },
  { id: "tail-L-T", pos: [0.68, 0.15, 0.12], exhaust: [-0.14, 0.78, 0.61], fires: { pitch: 1, yaw: 1 }, plumeOnly: true },
  { id: "tail-L-B", pos: [0.68, -0.15, 0.12], exhaust: [-0.14, -0.78, 0.61], fires: { pitch: -1, yaw: 1 }, plumeOnly: true },
  // strafe on the wing flank, ON the hull (hull reaches z ~0.69; at z 0.60 its skin is
  // y -0.13..+0.05 for x 0.2..0.45). z 0.70 would be in the void past the edge.
  { id: "strafe-L-F", pos: [0.2, -0.06, 0.6], exhaust: [0, 0, 1], fires: { strafe: 1 }, plumeOnly: true },
  { id: "strafe-L-R", pos: [0.45, -0.06, 0.6], exhaust: [0, 0, 1], fires: { strafe: 1 }, plumeOnly: true },
  { id: "strafe-R-F", pos: [0.2, -0.06, -0.6], exhaust: [0, 0, -1], fires: { strafe: -1 }, plumeOnly: true },
  { id: "strafe-R-R", pos: [0.45, -0.06, -0.6], exhaust: [0, 0, -1], fires: { strafe: -1 }, plumeOnly: true },
  // lift: 4 bottom (lift +1 = up = gas down) + 4 top (lift -1 = down = gas up). Nozzles must sit
  // just OUTSIDE the skin (mid-hull skin at z +-0.18: bottom y -0.234, top y +0.185) — inside the
  // hull the plume is depth-tested away and invisible. Bottom y -0.24, top y +0.20.
  { id: "lift-B-FL", pos: [0.255, -0.25, 0.18], exhaust: [0, -1, 0], fires: { lift: 1 }, plumeOnly: true },
  { id: "lift-B-FR", pos: [0.255, -0.25, -0.18], exhaust: [0, -1, 0], fires: { lift: 1 }, plumeOnly: true },
  { id: "lift-B-RL", pos: [0.385, -0.25, 0.18], exhaust: [0, -1, 0], fires: { lift: 1 }, plumeOnly: true },
  { id: "lift-B-RR", pos: [0.385, -0.25, -0.18], exhaust: [0, -1, 0], fires: { lift: 1 }, plumeOnly: true },
  { id: "lift-T-FL", pos: [0.255, 0.21, 0.18], exhaust: [0, 1, 0], fires: { lift: -1 }, plumeOnly: true },
  { id: "lift-T-FR", pos: [0.255, 0.21, -0.18], exhaust: [0, 1, 0], fires: { lift: -1 }, plumeOnly: true },
  { id: "lift-T-RL", pos: [0.385, 0.21, 0.18], exhaust: [0, 1, 0], fires: { lift: -1 }, plumeOnly: true },
  { id: "lift-T-RR", pos: [0.385, 0.21, -0.18], exhaust: [0, 1, 0], fires: { lift: -1 }, plumeOnly: true },
  // roll on the wing flank (z +-0.60 — 0.70 is past the edge, in the void), skin there is
  // y -0.14..+0.05: top row y +0.04, bottom row y -0.14, just outside the hull.
  // roll: bow-side nozzles pulled well toward the center (wings wider there): z +-0.47;
  // stern-side just a bit closer to the hull: z +-0.58.
  // Mirror rule: L and R nozzles always share the SAME |z| — a signed "+Z/-Z" nudge applied
  // to both sides breaks the symmetry (0.513 vs 0.427). Symmetric values here.
  { id: "roll-R-B-F", pos: [0.278, -0.14, -0.427], exhaust: [0, -1, 0], fires: { roll: 1 }, plumeOnly: true },
  { id: "roll-R-B-R", pos: [0.439, -0.14, -0.569], exhaust: [0, -1, 0], fires: { roll: 1 }, plumeOnly: true },
  { id: "roll-R-T-F", pos: [0.278, 0.04, -0.427], exhaust: [0, 1, 0], fires: { roll: -1 }, plumeOnly: true },
  { id: "roll-R-T-R", pos: [0.439, 0.04, -0.569], exhaust: [0, 1, 0], fires: { roll: -1 }, plumeOnly: true },
  { id: "roll-L-B-F", pos: [0.278, -0.14, 0.427], exhaust: [0, -1, 0], fires: { roll: -1 }, plumeOnly: true },
  { id: "roll-L-B-R", pos: [0.439, -0.14, 0.569], exhaust: [0, -1, 0], fires: { roll: -1 }, plumeOnly: true },
  { id: "roll-L-T-F", pos: [0.278, 0.04, 0.427], exhaust: [0, 1, 0], fires: { roll: 1 }, plumeOnly: true },
  { id: "roll-L-T-R", pos: [0.439, 0.04, 0.569], exhaust: [0, 1, 0], fires: { roll: 1 }, plumeOnly: true },
];

// The wrapper group scales the thrusters by LUMINA_SCALE exactly like the hull — so a plume
// drawn in local units comes out LUMINA_SCALE times bigger than on the other ships.
// Divide it back: world plume size ends up identical to the ShiftDart's.
export const RCS_NOZZLES_SIZED: RcsNozzle[] = RCS_NOZZLES.map((n) => ({ ...n, plumeScale: 1 / LUMINA_SCALE }));

export function Lumina({ ctlRef, hiddenNozzleIds = [], nozzles3dOverride }: { ctlRef: MutableRefObject<ShipCommands>; hiddenNozzleIds?: string[]; nozzles3dOverride?: RcsNozzle[] }) {
  const { scene } = useGLTF("/models/lumina.glb");
  const registry = useMemo<ThrusterRegistry>(() => new Map(), []);
  // Flag every mesh of this big flat GLB hull: PlasmaGlow reads userData.plasmaAbsoluteThickness
  // and sizes its halo in ABSOLUTE world units for these meshes (a multiplicative x3.16 twin
  // on this hull renders as a giant fireball — see JOURNAL 2026-11-29 suite 3/4).
  // Runs during render, before PlasmaGlow's mount effect (sibling order in ShipMirror).
  useMemo(() => {
    scene.traverse((o) => {
      o.userData.plasmaAbsoluteThickness = true;
    });
  }, [scene]);
  // 3D nozzle list: the editor's live override when provided, else the file table —
  // always re-sized (plumeScale) so plumes keep their world size under the GLB wrapper scale.
  const nozzles3d = (nozzles3dOverride ?? RCS_NOZZLES).map((n) => ({ ...n, plumeScale: 1 / LUMINA_SCALE }));
  return (
    <group {...NOZZLE_FRAME}>
      <primitive object={scene} />
      {/* the plumes: shared ThrusterKit nozzles driven by the command envelope (ctlRef),
          positions in GLB local units so the wrapper scales/rotates them with the hull */}
      {nozzles3d.map((n) => (
        // plumeOnly lives on the nozzle data (n.plumeOnly = true for this GLB hull:
        // it already has black orifices at these spots, no 3D nozzle hardware on top)
        <Thruster key={n.id} nozzle={n} ctlRef={ctlRef} registry={registry} hidden={hiddenNozzleIds.includes(n.id)} />
      ))}
    </group>
  );
}

useGLTF.preload("/models/lumina.glb");
