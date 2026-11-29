import { useMemo } from "react";
import { useGLTF } from "@react-three/drei";

// The Lumina mockup — external GLB (Meshy "Lumina Voyager"), pure visuals, no logic
// (models/ decide nothing). Served from /public/models/ like every static asset.
// The GLB is authored nose-first toward -X (seen in game). Ships in this game point
// toward -Z, so LUMINA_YAW turns -X onto -Z (rotation.y = -PI/2 maps (-1,0) -> (0,-1)).
// Raw size is ~1.9 x 0.5 x 1.4 units — LUMINA_SCALE brings it to gameplay scale
// (~4 units, like ShiftSimple).
const LUMINA_SCALE = 2.2;
const LUMINA_YAW = -Math.PI / 2;

export function Lumina() {
  const { scene } = useGLTF("/models/lumina.glb");
  // Flag every mesh of this big flat GLB hull: PlasmaGlow reads userData.plasmaAbsoluteThickness
  // and sizes its halo in ABSOLUTE world units for these meshes (a multiplicative x3.16 twin
  // on this hull renders as a giant fireball — see JOURNAL 2026-11-29 suite 3/4).
  // Runs during render, before PlasmaGlow's mount effect (sibling order in ShipMirror).
  useMemo(() => {
    scene.traverse((o) => {
      o.userData.plasmaAbsoluteThickness = true;
    });
  }, [scene]);
  return (
    <group scale={LUMINA_SCALE} rotation={[0, LUMINA_YAW, 0]}>
      <primitive object={scene} />
    </group>
  );
}

useGLTF.preload("/models/lumina.glb");
