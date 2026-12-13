// ScaleReference.tsx — the "scale" tool scene: when active, it REPLACES the default
// ship display of the hub and renders BOTH ships side by side, centered on the origin
// (every editor camera looks at the origin = screen center). The distance between the
// two ships is MEASURED from the real bounding boxes of the models (Box3), not hardcoded.
// Default reference: "shift-dart".

import { useEffect, useRef, useState } from "react";
import { Box3, type Group } from "three";
import { modelRegistry } from "../../Entities";
import { makeShipCommands } from "../../models/ships/shared/ThrusterKit";

// Gap left between the two hulls, in world units.
const MARGIN = 2;
// Fallback separation before the first measure (and for empty models): the old fixed value.
const FALLBACK_SEPARATION = 8;

type ScaleReferenceProps = {
  shipId: string;
  referenceModelId: string;
};

export default function ScaleReference({ shipId, referenceModelId }: ScaleReferenceProps) {
  const ctlRef = useRef(makeShipCommands()); // idle commands shared by both ships: no thruster plumes in this view
  const shipGroupRef = useRef<Group>(null);
  const referenceGroupRef = useRef<Group>(null);
  const [separation, setSeparation] = useState(FALLBACK_SEPARATION); // distance between the two ship centers
  const ShipModel = modelRegistry[shipId];
  const ReferenceModel = modelRegistry[referenceModelId];

  // Measure the real width (X) of each model once mounted / when the models change:
  // separation = half width of A + half width of B + margin, so the hulls never overlap.
  useEffect(() => {
    if (!shipGroupRef.current || !referenceGroupRef.current) return;
    const shipBox = new Box3().setFromObject(shipGroupRef.current);
    const referenceBox = new Box3().setFromObject(referenceGroupRef.current);
    const shipHalfWidth = (shipBox.max.x - shipBox.min.x) / 2;
    const referenceHalfWidth = (referenceBox.max.x - referenceBox.min.x) / 2;
    setSeparation(shipHalfWidth + referenceHalfWidth + MARGIN);
  }, [shipId, referenceModelId]);

  return (
    <>
      <group ref={shipGroupRef} position={[-separation / 2, 0, 0]}>
        <ShipModel ctlRef={ctlRef} />
      </group>
      <group ref={referenceGroupRef} position={[separation / 2, 0, 0]}>
        <ReferenceModel ctlRef={ctlRef} />
      </group>
    </>
  );
}
