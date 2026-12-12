// nozzleMath.ts — pure geometry helpers for placed nozzles (no React, no three.js).

import type { RcsNozzle, Vec3 } from "../../models/ships/shared/ThrusterKit";

// Click this close (nozzle-frame units) to an existing nozzle selects it instead of
// stacking a new nozzle on top of it.
export const NOZZLE_CLICK_RADIUS = 0.15;

// Default fires of a placed nozzle, from plain geometry rules (ship frame).
// The gas blows along `exhaustDirection`, so the ship is pushed along F = -exhaustDirection.
// A nozzle serves a TRANSLATION (the axis of F) and possibly a ROTATION.
// A force applied off-center rotates the ship around the axis perpendicular to both the
// force direction and the lever arm. Sign = push direction x lever position.
export function determineFiresTranslationAndRotation(nozzlePosition: Vec3, exhaustDirection: Vec3): RcsNozzle["fires"] {

  const [positionX, positionY, positionZ] = nozzlePosition;
  const [exhaustX, exhaustY, exhaustZ] = exhaustDirection;

  // Force on the ship = opposite of the gas ejection.
  const forceX = -exhaustX;
  const forceY = -exhaustY;
  const forceZ = -exhaustZ;

  // Sign of a value: +1 or -1 once above the noise threshold, undefined below — never 0.
  // Threshold 0.01: a real click point carries tiny off-axis components (~0.001) that
  // must NOT create phantom rotation axes. Translation forces are exactly ±1, unaffected.
  const axisSign = (value: number): 1 | -1 | undefined => (Math.abs(value) > 0.01 ? (value > 0 ? 1 : -1) : undefined);

  const fires: RcsNozzle["fires"] = {};

  // Translation: the axis the ship is pushed along (forward = -Z, right = +X, up = +Y).
  const trans = axisSign(-forceZ); // pushed toward -Z = forward = trans +1
  if (trans !== undefined) fires.trans = trans;
  const strafe = axisSign(forceX); // pushed toward +X = right = strafe +1
  if (strafe !== undefined) fires.strafe = strafe;
  const lift = axisSign(forceY); // pushed toward +Y = up = lift +1
  if (lift !== undefined) fires.lift = lift;


  // Rotation ownership (simple rule, no overlap): yaw comes from X-force nozzles,
  // pitch and roll from Y-force nozzles, Z-force nozzles are pure translation.
  // Sign = lever arm position x push direction, per axis.
  if (Math.abs(forceX) > 0.01) {
    const yaw = axisSign(positionZ * forceX); // lever in Z x force in X -> rotation around Y
    if (yaw !== undefined) fires.yaw = yaw;
  } else if (Math.abs(forceY) > 0.01) {
    const pitch = axisSign(-positionZ * forceY); // lever in Z x force in Y -> rotation around X
    if (pitch !== undefined) fires.pitch = pitch;
    const roll = axisSign(positionX * forceY); // lever in X x force in Y -> rotation around Z
    if (roll !== undefined) fires.roll = roll;
  }
  // force along Z: pure translation, no rotation.
  return fires;
}
