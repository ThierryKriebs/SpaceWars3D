// ScaleReference.tsx — the "scale" tool scene: when active, it REPLACES the default
// ship display of the hub and renders BOTH ships side by side, centered on the origin
// (every editor camera looks at the origin = screen center). The gap between the ships
// is MEASURED from the real model widths (Box3), and a uniform zoom <= 1 is applied so
// the pair always fits on screen: zoom = visible world width / total pair width.
// Default reference: "shift-dart".

import { useEffect, useRef, useState } from "react";
import { useThree } from "@react-three/fiber";
import { Box3, type Group, type Mesh, type PerspectiveCamera } from "three";
import { modelRegistry } from "../../Entities";
import { makeShipCommands } from "../../models/ships/shared/ThrusterKit";

const MARGIN = 2; // gap between the two hulls, in world units
const FALLBACK_SEPARATION = 8; // before the first measure
const SCREEN_FILL = 0.9; // use only 90% of the visible width, keep a screen margin

type ScaleReferenceProps = {
  shipId: string;
  referenceModelId: string;
};

// Width along X of a model, measured in the group's LOCAL space (immune to the zoom
// wrapper scale): each mesh bounding box is brought back into the group frame.
function measureLocalWidthX(root: Group): number {
  root.updateWorldMatrix(true, true);
  const inverse = root.matrixWorld.clone().invert();
  const box = new Box3();
  root.traverse((obj) => {
    const mesh = obj as Mesh;
    if (!mesh.isMesh) return;
    if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
    box.union(mesh.geometry.boundingBox!.clone().applyMatrix4(mesh.matrixWorld).applyMatrix4(inverse));
  });
  return box.max.x - box.min.x;
}

export default function ScaleReference({ shipId, referenceModelId }: ScaleReferenceProps) {
  const ctlRef = useRef(makeShipCommands()); // idle commands shared by both ships: no thruster plumes in this view
  const shipGroupRef = useRef<Group>(null);
  const referenceGroupRef = useRef<Group>(null);
  const [widths, setWidths] = useState<[number, number] | null>(null); // measured X widths of both models
  const { camera, size } = useThree(); // camera + viewport size in pixels (we are inside the Canvas)
  const ShipModel = modelRegistry[shipId];
  const ReferenceModel = modelRegistry[referenceModelId];

  useEffect(() => {
    if (!shipGroupRef.current || !referenceGroupRef.current) return;
    setWidths([measureLocalWidthX(shipGroupRef.current), measureLocalWidthX(referenceGroupRef.current)]);
  }, [shipId, referenceModelId]);

  const separation = widths ? widths[0] + widths[1] + MARGIN : FALLBACK_SEPARATION;
  // World width visible at the origin for the current camera: height = 2*distance*tan(fov/2), width = height*aspect.
  const cam = camera as PerspectiveCamera;
  const distance = cam.position.length(); // editor cameras look at the origin
  const visibleHeight = 2 * distance * Math.tan((cam.fov * Math.PI) / 360);
  const visibleWidth = visibleHeight * (size.width / size.height);
  // Uniform zoom <= 1 (like pulling the camera back): both ships keep their real size ratio.
  const zoom = widths ? Math.min(1, (SCREEN_FILL * visibleWidth) / separation) : 1;

  return (
    <group scale={zoom}>
      <group ref={shipGroupRef} position={[-separation / 2, 0, 0]}>
        <ShipModel ctlRef={ctlRef} />
      </group>
      <group ref={referenceGroupRef} position={[separation / 2, 0, 0]}>
        <ReferenceModel ctlRef={ctlRef} />
      </group>
    </group>
  );
}
