"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";

// The 3D ship preview is WebGL: it must never render on the server -> ssr: false.
const ShipPreview = dynamic(() => import("@/components/game/ShipPreview"), { ssr: false });

// MainMenu.tsx — the home screen. Pure 2D React (components/ui/): no WebGL here.
// Two levels: title + PLAY button, then the submenu (Campaign / Options / Free flight).

// Display data for the Options key map (AZERTY labels). Keep in sync with the
// KEYMAP table in game/controls/keyboard.ts.
export const KEY_LIST: { label: string; action: string }[] = [
  { label: "Z", action: "Poussée avant" },
  { label: "S", action: "Rétrofusée" },
  { label: "Q", action: "Strafe gauche" },
  { label: "D", action: "Strafe droite" },
  { label: "Maj gauche", action: "Monter" },
  { label: "Ctrl gauche", action: "Descendre" },
  { label: "E", action: "Frein translation" },
  { label: "Pavé 7", action: "Frein rotation" },
  { label: "Pavé 8", action: "Tangage nez bas (= rotation axe X)" },
  { label: "Pavé 5", action: "Tangage nez haut (= rotation axe X)" },
  { label: "Pavé 4", action: "Lacet gauche (= rotation axe Y)" },
  { label: "Pavé 6", action: "Lacet droite (= rotation axe Y)" },
  { label: "Flèche droite", action: "Roulis droite (= rotation axe Z)" },
  { label: "Entrée pavé", action: "Roulis gauche (= rotation axe Z)" },
];

// Ship choices for the selection screen — display data only. The ids must stay in sync
// with modelRegistry (Entities.tsx) and the stats sheets (PlayerShip.ts).
const SHIP_CHOICES: { id: string; name: string; stats: string }[] = [
  { id: "shift-dart", name: "SHIFT DART", stats: "Poussée 20 · Vitesse max 30 · Vivacité 3 / 1.5 — polyvalent" },
  { id: "interceptor", name: "INTERCEPTOR", stats: "Poussée 28 · Vitesse max 40 · Vivacité 4 / 2 — chasseur rapide et agile" },
];

const BUTTON =
  "w-64 rounded border border-zinc-700 px-6 py-3 text-lg tracking-widest " +
  "transition-colors hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40";

export default function DisplayMainMenu() {
  const router = useRouter();
  const [inSubmenu, setInSubmenu] = useState(false);
  const [showKeys, setShowKeys] = useState(false);
  const [selectShip, setSelectShip] = useState(false);
  const [selectedShip, setSelectedShip] = useState("shift-dart");

  if (showKeys) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-8 bg-black text-zinc-100">
        <h1 className="text-3xl font-bold tracking-widest">TOUCHES</h1>
        <ul className="grid grid-cols-2 gap-x-16 gap-y-2 text-sm">
          {KEY_LIST.map((k) => (
            <li key={k.label} className="flex gap-4">
              <span className="w-28 text-right font-mono text-zinc-400">{k.label}</span>
              <span>{k.action}</span>
            </li>
          ))}
        </ul>
        <button onClick={() => setShowKeys(false)} className={BUTTON}>
          RETOUR
        </button>
      </main>
    );
  }

  if (selectShip) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-8 bg-black text-zinc-100">
        <h1 className="text-3xl font-bold tracking-widest">CHOISISSEZ un VAISSEAU</h1>
        <div className="flex w-full max-w-5xl items-center gap-8 px-8">
          {/* left: the 3D model, static for now */}
          <div className="h-[420px] w-1/2 overflow-hidden rounded border border-zinc-800 bg-zinc-950">
            <ShipPreview shipId={selectedShip} />
          </div>
          {/* right: ship list + characteristics of the selected one */}
          <div className="flex w-1/2 flex-col gap-4">
            {SHIP_CHOICES.map((s) => (
              <button
                key={s.id}
                onClick={() => setSelectedShip(s.id)}
                className={
                  "rounded border px-4 py-3 text-left transition-colors " +
                  (selectedShip === s.id ? "border-zinc-100 bg-zinc-800" : "border-zinc-700 hover:bg-zinc-900")
                }
              >
                <div className="text-lg font-bold tracking-widest">{s.name}</div>
                <div className="text-sm text-zinc-400">{s.stats}</div>
              </button>
            ))}
            <button onClick={() => router.push("/play?ship=" + selectedShip)} className={BUTTON}>
              LANCER
            </button>
            <button onClick={() => setSelectShip(false)} className={BUTTON}>
              RETOUR
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-12 bg-black text-zinc-100">
      <h1 className="text-6xl font-bold tracking-[0.3em]">SPACE WARS 3D</h1>
      {!inSubmenu ? (
        <button onClick={() => setInSubmenu(true)} className={BUTTON}>
          JOUER
        </button>
      ) : (
        <div className="flex flex-col gap-4">
          <button disabled className={BUTTON}>
            CAMPAGNE (à venir)
          </button>
          <button onClick={() => setShowKeys(true)} className={BUTTON}>
            OPTIONS
          </button>
          <button onClick={() => setSelectShip(true)} className={BUTTON}>
            VOL LIBRE
          </button>
        </div>
      )}
    </main>
  );
}
