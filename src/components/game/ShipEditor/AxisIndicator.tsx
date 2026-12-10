// AxisIndicator — small orientation gizmo drawn as an HTML overlay (inline SVG),
// pinned bottom-left of the 3D viewport. It shows how the ship's X/Y/Z axes
// project onto the screen in the active editor view: one line per axis with an
// arrowhead on BOTH ends (the two directions) and the axis letter at the + end.
// The axis pointing toward/away from the camera (depth) is drawn as a 45° diagonal.

import type { EditorView } from "./index";

// Where each ship axis points on screen for a given view.
// Ship frame: bow = -Z, stern = +Z, up = +Y, left = -X, right = +X.
type ScreenDirection =
  | "screen-right"
  | "screen-left"
  | "screen-up"
  | "screen-down"
  | "diagonal-out" // 45° up-right, axis coming toward the viewer
  | "diagonal-in"; // 45° down-left, axis going away from the viewer

const VIEW_AXES: Record<EditorView, { x: ScreenDirection; y: ScreenDirection; z: ScreenDirection }> = {
  top: { x: "screen-right", y: "diagonal-out", z: "screen-down" },
  bottom: { x: "screen-left", y: "diagonal-in", z: "screen-up" },
  bow: { x: "screen-right", y: "screen-up", z: "diagonal-in" },
  stern: { x: "screen-left", y: "screen-up", z: "diagonal-out" },
  left: { x: "diagonal-in", y: "screen-up", z: "screen-right" },
  right: { x: "diagonal-out", y: "screen-up", z: "screen-left" },
  game: { x: "screen-right", y: "screen-up", z: "diagonal-out" },
};

// Unit vectors in SVG screen coordinates (y grows downward).
const DIRECTION_VECTORS: Record<ScreenDirection, { x: number; y: number }> = {
  "screen-right": { x: 1, y: 0 },
  "screen-left": { x: -1, y: 0 },
  "screen-up": { x: 0, y: -1 },
  "screen-down": { x: 0, y: 1 },
  "diagonal-out": { x: Math.SQRT1_2, y: -Math.SQRT1_2 },
  "diagonal-in": { x: -Math.SQRT1_2, y: Math.SQRT1_2 },
};

const AXIS_COLORS = { x: "#ff6b6b", y: "#51cf66", z: "#748ffc" } as const;

// Build the three points of an arrowhead triangle at (destinationX, destinationY) pointing along (unitX, unitY).
function arrowHeadPoints(destinationX: number, destinationY: number, unitX: number, unitY: number, headSize: number): string {
  const perpendicularX = -unitY;
  const perpendicularY = unitX;
  const baseX = destinationX - unitX * headSize;
  const baseY = destinationY - unitY * headSize;
  const leftX = baseX + perpendicularX * headSize * 0.6;
  const leftY = baseY + perpendicularY * headSize * 0.6;
  const rightX = baseX - perpendicularX * headSize * 0.6;
  const rightY = baseY - perpendicularY * headSize * 0.6;
  return `${destinationX},${destinationY} ${leftX},${leftY} ${rightX},${rightY}`;
}

// One axis: a single arrow from the origin (center) toward increasing values,
// with one arrowhead at the tip and the axis letter just beyond it.
// The depth axis uses the same rule — the arrow simply leaves the origin at 45°.
function AxisLine({
  direction, //"screen-right"
  label,     //"X" 
  color,
  centerX,
  centerY,
  halfLength,
}: {
  direction: ScreenDirection; // "screen-right"
  label: string;
  color: string;
  centerX: number;
  centerY: number;
  halfLength: number;
}) {
  const vector = DIRECTION_VECTORS[direction]; // { x: 1, y: 0 },
  const destinationX = centerX + vector.x * halfLength; // tip of the arrow
  const destinationY = centerY + vector.y * halfLength; // In Top viex, for axis X, destinationY = centerY + 0 * halfLength = centerY
  const headSize = 6;
  // Label sits just beyond the arrow tip.
  const labelX = centerX + vector.x * (halfLength + 10);
  const labelY = centerY + vector.y * (halfLength + 10) + 4;
  return (
    // g is used to group the line, arrowhead, and label together so they can be styled or transformed as a unit if needed.
    <g>
      // line and polygon are native SVG elements.
      <line x1={centerX} y1={centerY} x2={destinationX} y2={destinationY} stroke={color} strokeWidth="1.5" />
      <polygon points={arrowHeadPoints(destinationX, destinationY, vector.x, vector.y, headSize)} fill={color} />
      <text x={labelX} y={labelY} fill={color} fontSize="11" fontWeight="bold">
        {label}
      </text>
    </g>
  );
}

export default function AxisIndicator({ view }: { view: EditorView }) {
  const axes = VIEW_AXES[view]; // top: { x: "screen-right", y: "diagonal-out", z: "screen-down" },
  const size = 100;
  const center = size / 2;
  return (
    <div className="pointer-events-none absolute left-1/2 top-24 ml-40 z-10 select-none">
      <svg width={size} height={size} className="opacity-90">
        <AxisLine direction={axes.x} label="X" color={AXIS_COLORS.x} centerX={center} centerY={center} halfLength={30} />
        <AxisLine direction={axes.y} label="Y" color={AXIS_COLORS.y} centerX={center} centerY={center} halfLength={30} />
        <AxisLine direction={axes.z} label="Z" color={AXIS_COLORS.z} centerX={center} centerY={center} halfLength={30} />
        <circle cx={center} cy={center} r="2" fill="#e0e0e0" />
      </svg>
    </div>
  );
}
