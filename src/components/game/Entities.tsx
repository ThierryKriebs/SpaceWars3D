"use client";

// Entities.tsx — THE MIRROR of the entities.
// Called by: Scene.tsx, inside the <Canvas> (the 3D stage).
// Why: game/ computes the world into the photo (state); this file is the only place
// that turns the photo into visible 3D objects — one mockup per sheet, recopied every
// frame. It never computes gameplay: it only reads `state` and calls .set() on three.js.

import { useRef, type ComponentType, type MutableRefObject } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group } from "three";
import { state } from "@/game/core/state";
import type { ShipSheet } from "@/types";
import { ShiftSimple } from "./models/ships/ShiftSimple";
import { ShiftDart } from "./models/ships/ShiftDart";
import { Interceptor } from "./models/ships/Interceptor";
import { Lumina } from "./models/ships/Lumina";
import { makeShipCommands, type RcsNozzle, type ShipCommands } from "./models/ships/shared/ThrusterKit";
import { PlasmaGlow } from "./effects/PlasmaGlow";

// Every model receives the command envelope (ctlRef) filled from the ship's intent:
// models animate their hardware from it (RCS gas plumes, engine flame) — pure visuals.
// hiddenNozzleIds: optional (ship-editor only) — ids of nozzles temporarily deleted in the
// editor; the model hides their 3D hardware. The game never passes it.
// nozzles3dOverride: optional (ship-editor only) — when set, the model renders these nozzles
// (live editor state, e.g. repositioned) instead of its file table, so the 3D hardware follows
// the editor. The game never passes it.
type ModelProps = { ctlRef: MutableRefObject<ShipCommands>; hiddenNozzleIds?: string[]; nozzles3dOverride?: RcsNozzle[] };

// modelRegistry: model name (written in the ship's sheet) -> 3D mockup component.
// The sheet only carries the string ("shift-simple", "shift-dart"); this registry knows what to render.
export const modelRegistry: Record<string, ComponentType<ModelProps>> = {
  "shift-simple": ShiftSimple,
  "shift-dart": ShiftDart,
  "interceptor": Interceptor,
  "lumina": Lumina,
};

// Note: <group>, <mesh>... need no import — r3f turns every THREE class into a JSX tag.
export function Entities() {
  // The ship is spawned at module load (loop.ts), so it is already in the photo
  // at the first render: a plain map is enough, no spawn detection needed.
  return (
    <>
      {state.ships.map((ship, i) => (
        <ShipMirror key={i} ship={ship} />
      ))}
    </>
  );
}

// ShipMirror — one 3D mockup per ship sheet in the photo.
// <group> = THREE.Group: an invisible 3D container we can move/rotate as a whole.
// `ref` gives direct access to that 3D object: React does NOT re-render when a ref
// changes — that is the point, we move the object by hand, 60 times per second.
function ShipMirror({ ship }: { ship: ShipSheet }) {
  const ref = useRef<Group>(null); // once mounted, ref.current IS the THREE.Group
  const ctlRef = useRef<ShipCommands>(makeShipCommands()); // command envelope for the model's visuals
  useFrame(() => {
    const g = ref.current; // the real 3D object created by <group ref={ref}>
    if (!g) return;
    // the copy: read the photo -> set the 3D object. Nothing else.
    g.position.set(ship.position.x, ship.position.y, ship.position.z);
    g.quaternion.set(ship.rotation.x, ship.rotation.y, ship.rotation.z, ship.rotation.w);
    // Fill the command envelope for the model's visuals from the EFFECTIVE values written by
    // newton (ship.visualThrust / ship.visualRotation), not the raw intent: a locked axis at
    // rest shows no gas. Gas is ejected OPPOSITE to the push. Visual only — physics stays in newton.ts.
    const ctl = ctlRef.current;
    ctl.thrust = Math.max(0, ship.visualThrust.z);
    ctl.trans = ship.visualThrust.z;
    ctl.strafe = ship.visualThrust.x;
    ctl.lift = ship.visualThrust.y;
    ctl.pitch = ship.visualRotation.x;
    ctl.yaw = -ship.visualRotation.y; // yaw visual sign inverted vs the ThrusterKit nozzle table (numpad 4 <-> 6 swapped, verified in play)
    ctl.roll = ship.visualRotation.z;
  });
  // Ship3DModel = the 3D maquette chosen by name in the sheet: "shift-dart" -> <ShiftDart />.
  // `keyof typeof modelRegistry` = "any valid key of the registry" — the cast just
  // tells TypeScript that ship.model is one of those keys, so the lookup is safe.
  const Ship3DModel = modelRegistry[ship.model as keyof typeof modelRegistry];
  return (
    <group ref={ref}>
      <Ship3DModel ctlRef={ctlRef} /> {/* render the chosen maquette inside the movable group */}
      <PlasmaGlow ship={ship} /> {/* reentry plasma shell, intensity from ship.planetProximity */}
    </group>
  );
}
