import { state } from "../core/state";
import type { ShipSheet } from "@/types";

// The actor: behavior only — it writes into the photo, never renders.

// Per-ship sheets — THE single source of truth for ship tuning AND for the selection
// menu display (ShipSelectMenu reads this table: no duplicated numbers anywhere).
export type ShipStats = {
  name: string; // display name
  profile: string; // one-line presentation
  thrustPower: number;
  brakePower: number;
  turnPower: number;
  maxTurnRate: number;
  maxSpeed: number;
};
export const SHIP_SHEETS: Record<string, ShipStats> = {
  "shift-dart": { name: "SHIFT DART", profile: "Polyvalent", thrustPower: 20, brakePower: 20, turnPower: 3, maxTurnRate: 1.5, maxSpeed: 30 },
  interceptor: { name: "INTERCEPTOR", profile: "Chasseur rapide et agile", thrustPower: 28, brakePower: 22, turnPower: 4, maxTurnRate: 2, maxSpeed: 40 },
  lumina: { name: "LUMINA", profile: "Voyageur rapide et maniable", thrustPower: 24, brakePower: 18, turnPower: 3.5, maxTurnRate: 1.8, maxSpeed: 45 },
};

// Absolute reference per displayed stat: the selection menu draws its bars on a 0..100%
// scale where 100% = this reference value (not the best ship of the menu). Tune here.
export const STAT_REFERENCE: Record<"thrustPower" | "maxSpeed" | "turnPower" | "maxTurnRate", number> = {
  thrustPower: 40, // 20 (dart) -> 50%, 28 (interceptor) -> 70%
  maxSpeed: 60, // 30 -> 50%, 40 -> 67%
  turnPower: 6, // 3 -> 50%, 4 -> 67%
  maxTurnRate: 3, // 1.5 -> 50%, 2 -> 67%
};

// shipId picks the ship: the model name AND its stats sheet ("shift-dart" by default).
export function spawnPlayer(shipId: string = "shift-dart"): void {
  const s = SHIP_SHEETS[shipId] ?? SHIP_SHEETS["shift-dart"];
  const player: ShipSheet = {
    model: shipId,
    position: { x: 0, y: 0, z: -10 }, // 10 units in front of the default camera
    velocity: { x: 0, y: 0, z: 0 }, // starts at rest — press W to accelerate
    rotation: { x: 0, y: 0, z: 0, w: 1 }, // identity quaternion
    angularVelocity: { x: 0, y: 0, z: 0 }, // starts without spin
    intent: { thrust: 0, brake: 0, stopAllTranslation: 0, yawLeft: 0, yawRight: 0, pitchUp: 0, pitchDown: 0, rollLeft: 0, rollRight: 0, stopAllRotation: 0, strafeLeft: 0, strafeRight: 0, liftUp: 0, liftDown: 0 },
    thrustPower: s.thrustPower,
    brakePower: s.brakePower,
    stopAllBrakePower: 8, // units/s² — gentle dedicated auto-brake (E key)
    turnPower: s.turnPower, // rad/s² angular acceleration per axis (roll, pitch, yaw)
    maxTurnRate: s.maxTurnRate, // rad/s spin cap per axis (1.5 rad/s ≈ 86°/s)
    stopAllSpinBrakePower: 1, // rad/s² — dedicated spin auto-brake (numpad 7)
    maxSpeed: s.maxSpeed, // maximum linear speed (units/s), whatever the thrust
    lockInverseSpeedAxisX: 0,
    lockInverseSpeedAxisY: 0,
    lockInverseSpeedAxisZ: 0,
    lockInverseRotationAxisX: 0,
    lockInverseRotationAxisY: 0,
    lockInverseRotationAxisZ: 0,
    visualThrust: { x: 0, y: 0, z: 0 },
    visualRotation: { x: 0, y: 0, z: 0 },
    planetProximity: 0,
  };
  state.ships.push(player);
}

// The player actor decides: copies the global input into ITS OWN intent.
export function updatePlayer(): void {
  const player = state.ships[0];
  if (!player) return;

  // Copy the global input into the player's OWN intent.
  player.intent.thrust = state.input.thrust;
  player.intent.brake = state.input.brake;
  player.intent.stopAllTranslation = state.input.stopAllTranslation;
  player.intent.yawLeft = state.input.yawLeft;
  player.intent.yawRight = state.input.yawRight;
  player.intent.pitchUp = state.input.pitchUp;
  player.intent.pitchDown = state.input.pitchDown;
  player.intent.rollLeft = state.input.rollLeft;
  player.intent.rollRight = state.input.rollRight;
  player.intent.stopAllRotation = state.input.stopAllRotation;
  player.intent.strafeLeft = state.input.strafeLeft;
  player.intent.strafeRight = state.input.strafeRight;
  player.intent.liftUp = state.input.liftUp;
  player.intent.liftDown = state.input.liftDown;
}
