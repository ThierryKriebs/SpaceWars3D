// NozzleScene.tsx — the 3D scene of the "nozzles" tool: when the tool is active it
// REPLACES the hub's plain ship display and renders the ship the way the tool needs it:
// hull click handler to place nozzles, live nozzle overrides on the model, and the 3D
// rectangle markers around each nozzle. The hub itself only renders a plain ship.

import { modelRegistry } from "../../Entities";

import NozzleMarkers from "./NozzleMarkers";

import type { useNozzles } from "./useNozzles";

type NozzleSceneProps = {
  api: ReturnType<typeof useNozzles>;
  shipId: string;
};

export default function NozzleScene({ api, shipId }: NozzleSceneProps) {
  const { shipLocalFrameRef, commandsRef, nozzlePoints, hidden3DNozzlesIds, handleHullClick } = api;
  const Model = modelRegistry[shipId];
  return (
    // the group catches clicks on the hull meshes (pointer events bubble up to it)
    <group ref={shipLocalFrameRef} onPointerDown={handleHullClick}>
      <Model ctlRef={commandsRef} hiddenNozzleIds={hidden3DNozzlesIds} nozzles3dOverride={nozzlePoints} />
      <NozzleMarkers api={api} shipId={shipId} />
    </group>
  );
}
