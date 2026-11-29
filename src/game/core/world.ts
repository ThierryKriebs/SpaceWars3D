// world.ts — the geometry of the world, as PLAIN NUMBERS (no three.js:
// the game/ core stays pure and headless-testable).
// Shared by the physics (collision — newton.ts, updatePlanetCollision) and the
// rendering (Earth.tsx places its mesh from these constants).

export const EARTH = {
  position: { x: 0, y: 0, z: -110 }, // moved back so the bigger planet keeps the spawn (0,0,-10) 10 units above its surface (surface at z = -20)
  radius: 90, // real Earth is ~850 000x a fighter jet — impossible in game units, so the planet is made visually huge instead (8K textures + anisotropy keep it sharp)
} as const;

// Approximate radius of a ship for collision (the shift dart is ~3-4 units long).
export const SHIP_COLLISION_RADIUS = 1.5;

// The surface is a perfectly smooth sphere (relief is normal-map only, no geometric
// displacement), so the collision sphere is exactly EARTH.radius.
export const EARTH_SURFACE_MAX = EARTH.radius;

// Atmospheric plasma (reentry glow) starts at this distance from the planet center
// (10 units above the surface) and reaches full intensity at surface contact
// (EARTH_SURFACE_MAX + SHIP_COLLISION_RADIUS = 91.5).
export const PLASMA_OUTER_DISTANCE = EARTH.radius + 10; // 100 — plasma starts 10 units above the surface (at spawn the proximity is 0)

// Atmospheric drag (the physics of the reentry plasma): inside the same band
// (distance < PLASMA_OUTER_DISTANCE), the ship is braked at this rate per second,
// scaled by planetProximity (0 at the outer edge, 1 at surface contact).
export const ATMOSPHERE_DRAG = 0.8; // 1/s — tune here

// Camera field of view in degrees — shared by Scene.tsx (<Canvas camera={{ fov }}>) and
// Sun.tsx (sprite scale compensation). 55 instead of the r3f default 75: a narrower view
// means less perspective distortion at the screen edges (an off-center planet stays round).
export const CAMERA_FOV = 55;

// Camera near plane — simply: "from what distance the camera sees". The higher it is, the more
// precise the depth buffer is FAR away — but anything passing closer than `near` to the camera
// gets clipped (invisible). Depth precision scales like z^2/near: at the r3f default 0.1 it was
// ~0.15 units at 500 distance — exactly the surface/cloud gap (CLOUD_HEIGHT), causing
// z-fighting dots on the planet from afar. 4 fixes it: the chase camera sits ~11.5 units behind
// the ship, and even a wall touching the hull stays ~7 units away, so nothing gets clipped.
// NOTE: collisions are physics (newton.ts) and do NOT depend on near — near only affects rendering.
export const CAMERA_NEAR = 6; // default value: 0.1 — too low for a planet with clouds, causes z-fighting dots on the surface from afar
