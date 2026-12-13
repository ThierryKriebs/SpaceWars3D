// useScale.ts — state hook of the "scale" editing tool (the hub mounts it once and
// passes the pieces down, like useNozzles for the nozzles tool). All scale-tool state
// lives here, NOT in the hub: which reference model is shown next to the edited ship.
// The ◀ ▶ handlers to browse the reference models will be added here in a later step.

import { useState } from "react";

export function useScale() {
  const [referenceModelId, setReferenceModelId] = useState("shift-dart"); // default reference ship
  return { referenceModelId, setReferenceModelId };
}
