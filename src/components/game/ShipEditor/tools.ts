// tools.ts — the editing tools of the ship-editor toolbar: one entry per tool
// (id, label, icon). Adding a tool = one line here; Toolbar.tsx and index.tsx
// do not change.

import { Flame, Ruler, type LucideIcon } from "lucide-react";

export type EditorTool = { id: string; label: string; icon: LucideIcon };

export const TOOLS: EditorTool[] = [
  { id: "nozzles", label: "gestion destuyères", icon: Flame },
  { id: "scale", label: "échelle du vaisseau", icon: Ruler },
];
