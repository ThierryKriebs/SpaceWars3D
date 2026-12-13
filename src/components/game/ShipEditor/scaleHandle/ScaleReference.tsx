// ScaleReference.tsx — the "scale" tool scene: when active, it REPLACES the default
// ship display of the hub and renders BOTH ships side by side, centered on the origin
// (every editor camera looks at the origin = screen center). The two ships are spread
// along the SCREEN-HORIZONTAL axis (X, except in left/right views where it is Z —
// otherwise one ship would hide behind the other), so both stay visible in every view.
// The gap is MEASURED from the real model sizes (Box3) along that axis, and a uniform
// zoom <= 1 is applied so the pair always fits on screen: zoom = visible width / pair width.
// Default reference: "shift-dart".

import { useEffect, useRef, useState } from "react";
import { useThree } from "@react-three/fiber";
import { Box3, Vector3, type Group, type Mesh, type PerspectiveCamera } from "three";
import { modelRegistry } from "../../Entities";
import { makeShipCommands } from "../../models/ships/shared/ThrusterKit";
import type { EditorView } from "../views";

const MARGIN = 2; // gap between the two hulls, in world units
const FALLBACK_SEPARATION = 8; // before the first measure
const SCREEN_FILL = 0.9; // use only 90% of the visible width, keep a screen margin

type ScaleReferenceProps = {
  shipId: string;
  referenceModelId: string;
  view: EditorView;
};

// Size of a model along one axis (0=x, 1=y, 2=z), measured in the group's LOCAL space
// (immune to the zoom wrapper scale): each mesh bounding box is brought back into the group frame.
function measureLocalSize(root: Group, axis: 0 | 1 | 2): number {
  root.updateWorldMatrix(true, true);
  const inverse = root.matrixWorld.clone().invert();
  const box = new Box3();
  root.traverse((obj) => {
    const mesh = obj as Mesh;
    if (!mesh.isMesh) return;
    if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
    box.union(mesh.geometry.boundingBox!.clone().applyMatrix4(mesh.matrixWorld).applyMatrix4(inverse));
  });
  return box.getSize(new Vector3()).toArray()[axis];
}

export default function ScaleReference({ shipId, referenceModelId, view }: ScaleReferenceProps) {
  const ctlRef = useRef(makeShipCommands()); // idle commands shared by both ships: no thruster plumes in this view
  const shipGroupRef = useRef<Group>(null);
  const referenceGroupRef = useRef<Group>(null);
  const [shipSize, setShipSize] = useState<number | null>(null); // measured size of the edited ship along the spread axis
  const [referenceShipSize, setReferenceShipSize] = useState<number | null>(null); // measured size of the reference ship
  const { camera, size: viewportSize } = useThree(); // viewportSize = canvas size in pixels (the canvas is full-window)
  const ShipModel = modelRegistry[shipId];
  const ReferenceModel = modelRegistry[referenceModelId];
  // Spread along the screen-horizontal axis: Z in left/right views (camera looks along X), X otherwise.
  const axis: 0 | 1 | 2 = view === "left" || view === "right" ? 2 : 0;

  useEffect(() => {
    if (!shipGroupRef.current || !referenceGroupRef.current) return;
    setShipSize(measureLocalSize(shipGroupRef.current, axis));
    setReferenceShipSize(measureLocalSize(referenceGroupRef.current, axis));
  }, [shipId, referenceModelId, axis]);

  // Sizes are FULL sizes (edge to edge). Each ship sits on its CENTER, so only half of
  // each sticks out on the outer side.
  const flagShipsSizesMeasured = shipSize !== null && referenceShipSize !== null;
  const halfShip = flagShipsSizesMeasured ? shipSize / 2 : 0; // outer half of the edited ship
  const halfReference = flagShipsSizesMeasured ? referenceShipSize / 2 : 0; // outer half of the reference ship
  const centerDistance = flagShipsSizesMeasured ? halfShip + halfReference + MARGIN : FALLBACK_SEPARATION; // between the two centers
  // World width visible on screen at the origin: height from distance*fov, then width = height * aspect.
  // The zoom below compares this width to the pair width to fit both ships on screen.
  const cam = camera as PerspectiveCamera;
  const distance = cam.position.length(); // editor cameras look at the origin
  const visibleHeight = 2 * distance * Math.tan((cam.fov * Math.PI) / 360); // fov*PI/360 = fov/2 in radians
  const aspect = viewportSize.width / viewportSize.height; // screen aspect ratio (the canvas is full-window)
  const visibleWidth = visibleHeight * aspect; // the screen is wider than tall, and so is the visible world
  // Total width the two ships occupy on screen: centers + the outer half of each ship.
  const widthOf2Ships = centerDistance + halfShip + halfReference;
  // Uniform zoom <= 1 (like pulling the camera back): both ships keep their real size ratio.
  const zoom = flagShipsSizesMeasured ? Math.min(1, (SCREEN_FILL * visibleWidth) / widthOf2Ships) : 1;

  // Screen-right direction in world space = the camera's local +X axis. The reference ship
  // must ALWAYS appear on the right of the screen, so the spread sign follows the camera:
  // if the spread axis points screen-left, both positions are flipped.
  const screenRight = new Vector3(1, 0, 0).applyQuaternion(camera.quaternion);
  const axisDirection: [number, number, number] = [0, 0, 0];
  axisDirection[axis] = 1;
  const rightSign = screenRight.dot(new Vector3(...axisDirection)) >= 0 ? 1 : -1;

  const shipPos: [number, number, number] = [0, 0, 0];
  const referencePos: [number, number, number] = [0, 0, 0];
  shipPos[axis] = (-centerDistance / 2) * rightSign; // edited ship on the left
  referencePos[axis] = (centerDistance / 2) * rightSign; // reference always on the right

  return (
    <group scale={zoom}>
      <group ref={shipGroupRef} position={shipPos}>
        <ShipModel ctlRef={ctlRef} />
      </group>
      <group ref={referenceGroupRef} position={referencePos}>
        <ReferenceModel ctlRef={ctlRef} />
      </group>
    </group>
  );
}
