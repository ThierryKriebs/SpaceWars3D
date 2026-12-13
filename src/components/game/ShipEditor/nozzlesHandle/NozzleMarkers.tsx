// NozzleMarkers.tsx — the 3D rectangle outlines drawn around each placed nozzle inside the
// editor Canvas. CameraFacing (billboard) keeps every rectangle a full square facing the
// camera, whatever the ship's NOZZLE_FRAME transform and the active view.

import { useRef, type ReactNode } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { Group } from "three";
import type { Vec3 } from "../../models/ships/shared/ThrusterKit";
import { NOZZLE_FRAMES } from "./shipTables";
import type { useNozzles } from "./useNozzles";

// Billboard (display board) marker: every frame, orient the group so its local +Z faces the camera,
// compensating the parent (nozzle-frame) transform.
export function CameraFacing({ position, children }: { position: Vec3; children: ReactNode }) {
  const ref = useRef<Group>(null);
  const { camera } = useThree();
  useFrame(() => {
    // billboard: like a road sign, the marker turns each frame to always face the camera
    // Simple protection if the parent from all Nozzle (group NozzleFrameRef) is not mounted yet: skip this frame, the next one will do it.
    const group = ref.current;
    if (!group?.parent) return;

    // The parent (nozzle-frame) transform is applied to the nozzle position, so the marker
    const parentWorldQuat = new THREE.Quaternion();

    // Invert the parent world quaternion to cancel its rotation, then apply the camera's quaternion to face the camera.
    group.parent.getWorldQuaternion(parentWorldQuat).invert();

    // The marker's quaternion = parent world inverse x camera quaternion.
    group.quaternion.copy(parentWorldQuat).multiply(camera.quaternion);
  });
  return (
    // raycast disabled: markers must never intercept hull clicks (they would add
    // extra intersections and place several nozzles per click)
    <group ref={ref} position={position} raycast={() => null}>
      {children}
    </group>
  );
}

// The hub renders the ship itself; THIS module draws the nozzle markers. It only
// receives the tool api (useNozzles result) and the ship id — no nozzle internals.
type NozzleMarkersProps = {
  api: ReturnType<typeof useNozzles>;
  shipId: string;
};

export default function NozzleMarkers({ api, shipId }: NozzleMarkersProps) {
  const { nozzlePoints, selectedNozzleIndex, nozzleFrameRef } = api;
  return (
    // rectangle OUTLINE around each nozzle (not filled), in the model's own wrapper
    // transform so it surrounds the existing black orifice exactly
    <group ref={nozzleFrameRef} {...(NOZZLE_FRAMES[shipId] ?? {})}>
      {nozzlePoints.map((nozzle, pointIndex) => {
        const selected = pointIndex === selectedNozzleIndex;
        // Visual marker is lifted slightly outward along the exhaust so the whole
        // rectangle stays above the hull surface (stored pos is NOT changed).
        const lift = 0.02;
        const markerPos: Vec3 = [
          nozzle.pos[0] + nozzle.exhaust[0] * lift,
          nozzle.pos[1] + nozzle.exhaust[1] * lift,
          nozzle.pos[2] + nozzle.exhaust[2] * lift,
        ];
        return (
          <CameraFacing key={pointIndex} position={markerPos}>
            {/* Selected marker: double rectangle (two sizes) in blue, the others stay thin red */}
            {/* raycast disabled on each lineSegments: markers must never intercept hull clicks */}
            <lineSegments key={selected ? "outer" : "single"} raycast={() => null}>
              <edgesGeometry args={[new THREE.PlaneGeometry(selected ? 0.26 : 0.18, selected ? 0.26 : 0.18)]} />
              <lineBasicMaterial color={selected ? "#3399ff" : "#ff3333"} />
            </lineSegments>
            {selected && (
              <lineSegments key="inner" raycast={() => null}>
                <edgesGeometry args={[new THREE.PlaneGeometry(0.18, 0.18)]} />
                <lineBasicMaterial color="#3399ff" />
              </lineSegments>
            )}
          </CameraFacing>
        );
      })}
    </group>
  );
}
