// views.ts — the editor camera views: the six ship sides plus the in-game chase view.
// Pure data + types (no React, no three.js): shared by the editor hub (index.tsx)
// and the orientation gizmo (AxisIndicator.tsx).

import type { Vec3 } from "../models/ships/shared/ThrusterKit";

// The six editor views, named after the SHIP sides (game ship frame: bow = -Z, stern = +Z,
// up = +Y, left = -X, right = +X — see Interceptor/ShiftDart "nose pointing forward (-z)"):
// the camera sits on that side of the ship and looks at the origin.
export type EditorView = "top" | "bottom" | "bow" | "stern" | "left" | "right" | "game";

export const VIEWS: EditorView[] = ["top", "bottom", "bow", "stern", "left", "right", "game"];

export const VIEW_LABELS: Record<EditorView, string> = {
  top: "dessus",
  bottom: "dessous",
  bow: "proue",
  stern: "poupe",
  left: "gauche",
  right: "droite",
  game: "jeu (simulation)",
};

// Camera position per view. The tiny 0.01 offset on the other axes avoids the
// degenerate lookAt when the view direction is exactly parallel to camera.up.
export const VIEW_CAMERA_POSITIONS: Record<EditorView, [number, number, number]> = {
  top: [0, 10, 0.01],
  bottom: [0, -10, 0.01],
  bow: [0, 0.01, -10],
  stern: [0, 0.01, 10],
  left: [-10, 0.01, 0],
  right: [10, 0.01, 0],
  game: [0, 3, 8], // chase view behind the ship, like in /play (ship does not move in the editor)
};

// Exhaust direction per view, in the SHIP frame. When you click the hull, the new nozzle's
// gas must blow out of the side facing the camera, otherwise the plume would go into the
// hull and stay invisible: exhaust points FROM the ship TOWARD the camera (same sign as the
// camera position — view "top": camera at +Y, exhaust [0, 1, 0]).
export const VIEW_EXHAUST_DIRECTIONS: Record<EditorView, Vec3> = {
  top: [0, 1, 0],
  bottom: [0, -1, 0],
  bow: [0, 0, -1],
  stern: [0, 0, 1],
  left: [-1, 0, 0],
  right: [1, 0, 0],
  game: [0, 0, 1], // unused: hull clicks are disabled in game view
};
