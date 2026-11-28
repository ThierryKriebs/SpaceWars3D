import type { ShipSheet, InputIntent } from "@/types";

// The photo of the world at instant T — the single source of truth.
// Pure data, no methods.
export const state = {
  tickCount: 0,
  // Pause flag: written only by game/controls/ (Escape key), read by loop.ts and the UI mirrors.
  paused: false,
  ships: [] as ShipSheet[],
  // Player intentions (0-1 values): written only by game/controls/.
  input: { thrust: 0, brake: 0, stopAllTranslation: 0, yawLeft: 0, yawRight: 0, pitchUp: 0, pitchDown: 0, rollLeft: 0, rollRight: 0, stopAllRotation: 0, strafeLeft: 0, strafeRight: 0, liftUp: 0, liftDown: 0 } as InputIntent,
};
