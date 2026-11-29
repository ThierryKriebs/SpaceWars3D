"use client";

// CameraRig.tsx — THE CAMERA MIRROR.
// Called by: Scene.tsx, inside the <Canvas>. Replaces OrbitControls (kept commented there).
// Why: reads the player's position + rotation in the photo (state) and places the
// camera behind the ship along its own axis, looking forward — every frame.
// Renders nothing itself.

import { useFrame, useThree } from "@react-three/fiber";
import { Quaternion, Vector3 } from "three";
import { state } from "@/game/core/state";

// Chase camera offset in the SHIP's local frame, tuned for the fov 55 of Scene.tsx:
// high and far enough to keep the whole ship AND its rear thrusters in frame.
const CAMERA_OFFSET_UP = 3.5;
const CAMERA_OFFSET_BACK = 11;

export function CameraRig() {
  // The <Canvas>'s own camera, read from its state — no props needed.
  const { camera } = useThree();
  useFrame(() => { // every rendered frame (~60/s):
    const ship = state.ships[0]; // the player's sheet in the photo
    if (!ship) return;
    // The chase camera is GLUED to the ship's frame (Descent-style): it takes the
    // ship's exact orientation and sits at the offset in the ship's local frame.
    // The ship is always centered and the view follows the
    // ship's real angles (yaw AND pitch) — no clamp, no blocking, no flip.
    const q = new Quaternion(ship.rotation.x, ship.rotation.y, ship.rotation.z, ship.rotation.w);
    const offset = new Vector3(0, CAMERA_OFFSET_UP, CAMERA_OFFSET_BACK).applyQuaternion(q);
    camera.position.set(ship.position.x + offset.x, ship.position.y + offset.y, ship.position.z + offset.z);
    camera.quaternion.copy(q); // look along the ship's own -Z (its nose)
  });
  return null; // only moves the camera, renders nothing
}
