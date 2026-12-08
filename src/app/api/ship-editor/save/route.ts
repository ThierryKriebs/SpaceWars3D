import { NextResponse } from "next/server";
import { readFile, writeFile } from "fs/promises";
import path from "path";
import type { RcsNozzle, Vec3 } from "@/components/game/models/ships/shared/ThrusterKit";

// Dev-only save endpoint for /ship-editor: the browser cannot write to disk,
// so the editor POSTs the placed nozzles here and this route overwrites the
// nozzle table of ONE ship file. Refuses to run in production.

// Standard: every ship file declares its nozzle table as
// `const RCS_NOZZLES: RcsNozzle[] = [ ... ];` (never exported, always this name).
const NOZZLE_TABLE = "RCS_NOZZLES";

// shipId (registry key) -> ship source file.
const SHIP_TABLES: Record<string, { file: string }> = {
  lumina: { file: "Lumina.tsx" },
  "shift-dart": { file: "ShiftDart.tsx" },
  interceptor: { file: "Interceptor.tsx" },
  "shift-simple": { file: "ShiftSimple.tsx" },
};

const SHIPS_DIR = path.join(process.cwd(), "src/components/game/models/ships");

const formatNumber = (value: number) => value.toFixed(3);
const formatVec3 = (vector: Vec3) => `[${vector.map(formatNumber).join(", ")}]`;

export async function POST(request: Request) {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ ok: false, error: "save endpoint is dev-only" }, { status: 403 });
  }
  let body: { shipId?: string; nozzles?: RcsNozzle[] };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid JSON body" }, { status: 400 });
  }
  const entry = body.shipId ? SHIP_TABLES[body.shipId] : undefined;
  if (!entry) return NextResponse.json({ ok: false, error: `unknown shipId: ${body.shipId}` }, { status: 400 });
  if (!Array.isArray(body.nozzles) || body.nozzles.length === 0) {
    return NextResponse.json({ ok: false, error: "nozzles must be a non-empty array" }, { status: 400 });
  }

  // Read the ship source file
  const filePath = path.join(SHIPS_DIR, entry.file); // SHIPS_DIR is fixed, entry.file comes from SHIP_TABLES (no user input)
  const source = await readFile(filePath, "utf8");

  // Build then new nozzle table string from the posted nozzles.
  // Optional fields (plumeScale, plumeOnly) are written only when set, to keep the table clean.
  const newLines = body.nozzles.map((newNozzle) => {
    const optionalFields: string[] = [];
    if (newNozzle.plumeScale !== undefined) optionalFields.push(`plumeScale: ${formatNumber(newNozzle.plumeScale)}`);
    if (newNozzle.plumeOnly) optionalFields.push(`plumeOnly: true`);
    const optionalPart = optionalFields.length > 0 ? `, ${optionalFields.join(", ")}` : "";
    return `  { id: ${JSON.stringify(newNozzle.id)}, pos: ${formatVec3(newNozzle.pos)}, exhaust: ${formatVec3(newNozzle.exhaust)}, fires: ${JSON.stringify(newNozzle.fires)}${optionalPart} },`;
  });
  const newTable = `const ${NOZZLE_TABLE}: RcsNozzle[] = [\n${newLines.join("\n")}\n];`;

  // Example: Table Lumina_nozzles
  // const LUMINA_NOZZLES: RcsNozzle[] = [
  //   { id: "nozzle-1", pos: [...], exhaust: [...], fires: {} },
  //   { id: "nozzle-2", pos: [...], exhaust: [...], fires: {} },
  // ];

  // The regex is exactly the standard header + everything up to the closing `];`.
  const tableRegex = new RegExp(`const ${NOZZLE_TABLE}: RcsNozzle\\[\\] = \\[[\\s\\S]*?\\];`);
  if (!tableRegex.test(source)) {
    return NextResponse.json({ ok: false, error: `table ${NOZZLE_TABLE} not found in ${entry.file}` }, { status: 422 });
  }
  await writeFile(filePath, source.replace(tableRegex, newTable), "utf8");
  return NextResponse.json({ ok: true, shipId: body.shipId, count: body.nozzles.length });
}
