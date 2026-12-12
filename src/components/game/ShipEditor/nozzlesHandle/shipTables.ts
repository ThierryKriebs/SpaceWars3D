// shipTables.ts — per-ship nozzle data read from each ship file: the existing RCS_NOZZLES
// table and the NOZZLE_FRAME transform (the inner group that carries hull AND nozzles).
// The editor's markers AND click coordinates use the SAME transform, so they sit exactly
// on the orifices.

import type { NozzleFrame, RcsNozzle } from "../../models/ships/shared/ThrusterKit";
import { RCS_NOZZLES as interceptorNozzles, NOZZLE_FRAME as interceptorFrame } from "../../models/ships/Interceptor";
import { RCS_NOZZLES as luminaNozzles, NOZZLE_FRAME as luminaFrame } from "../../models/ships/Lumina";
import { RCS_NOZZLES as shiftDartNozzles, NOZZLE_FRAME as shiftDartFrame } from "../../models/ships/ShiftDart";
import { RCS_NOZZLES as shiftSimpleNozzles, NOZZLE_FRAME as shiftSimpleFrame } from "../../models/ships/ShiftSimple";

// Existing nozzle table of each ship, read from the exported RCS_NOZZLES of its file.
export const NOZZLE_TABLES: Record<string, RcsNozzle[]> = {
  "shift-simple": shiftSimpleNozzles,
  "shift-dart": shiftDartNozzles,
  interceptor: interceptorNozzles,
  lumina: luminaNozzles,
};

// Uniform contract: every ship exports its own NOZZLE_FRAME.
export const NOZZLE_FRAMES: Record<string, NozzleFrame> = {
  "shift-simple": shiftSimpleFrame,
  "shift-dart": shiftDartFrame,
  interceptor: interceptorFrame,
  lumina: luminaFrame,
};
