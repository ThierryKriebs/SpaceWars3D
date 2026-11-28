"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { SHIP_SHEETS, type ShipStats } from "@/game/entities/PlayerShip";

// The 3D ship preview is WebGL: it must never render on the server -> ssr: false.
const ShipPreview = dynamic(() => import("@/components/game/ShipPreview"), { ssr: false });

// Ship list from the single source of truth (SHIP_SHEETS in game/entities/PlayerShip.ts):
// no hardcoded number in this menu — tuning a stat there updates this screen automatically.
// The ids must stay valid keys of modelRegistry (Entities.tsx) for the 3D preview.
const SHIP_IDS = Object.keys(SHIP_SHEETS);

const BUTTON =
  "w-64 rounded border border-zinc-700 px-6 py-3 text-lg tracking-widest " +
  "transition-colors hover:bg-zinc-800";

const ARROW =
  "rounded border border-zinc-700 px-4 py-2 text-2xl transition-colors hover:bg-zinc-800";

// ShipSelectMenu.tsx — the ship selection screen, opened by MainMenu (VOL LIBRE).
// Layout: left = ship name with prev/next arrows + characteristics one under the other,
// right = the 3D model. LANCER starts the game: /play?ship=<id>.
export default function ShipSelectMenu({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const [index, setIndex] = useState(0);
  const shipId = SHIP_IDS[index];
  const ship: ShipStats = SHIP_SHEETS[shipId];
  // Display rows derived from the stats sheet — the only numbers shown on this screen.
  const rows = [
    { label: "Poussée", value: String(ship.thrustPower) },
    { label: "Vitesse max", value: String(ship.maxSpeed) },
    { label: "Accélération angulaire", value: String(ship.turnPower) },
    { label: "Vitesse de rotation max", value: String(ship.maxTurnRate) },
    { label: "Profil", value: ship.profile },
  ];
  // Circular navigation, written as plain sentences: prev goes back, or wraps to the
  // last ship from the first one; next goes forward, or wraps to the first from the last.
  // setIndex((i) => ...) receives the CURRENT index from React — no closure on `index`.
  const prev = () => setIndex((i) => (i > 0 ? i - 1 : SHIP_IDS.length - 1));
  const next = () => setIndex((i) => (i < SHIP_IDS.length - 1 ? i + 1 : 0));

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 bg-black text-zinc-100">
      <h1 className="text-3xl font-bold tracking-widest">CHOISIS TON VAISSEAU</h1>
      <div className="flex w-full max-w-5xl items-center gap-8 px-8">
        {/* left: name + arrows, then characteristics one under the other */}
        <div className="flex w-1/2 flex-col items-start gap-6">
          <div className="flex items-center gap-6">
            <button onClick={prev} className={ARROW} aria-label="Vaisseau précédent">
              ◀
            </button>
            <h2 className="w-56 text-center text-2xl font-bold tracking-widest">{ship.name}</h2>
            <button onClick={next} className={ARROW} aria-label="Vaisseau suivant">
              ▶
            </button>
          </div>
          <ul className="flex flex-col gap-2 text-sm">
            {rows.map((s) => (
              <li key={s.label} className="flex gap-4">
                <span className="w-52 text-zinc-400">{s.label}</span>
                <span className="font-mono">{s.value}</span>
              </li>
            ))}
          </ul>
          <button onClick={() => router.push("/play?ship=" + shipId)} className={BUTTON}>
            LANCER
          </button>
          <button onClick={onClose} className={BUTTON}>
            RETOUR
          </button>
        </div>
        {/* right: the 3D model, static for now */}
        <div className="h-[420px] w-1/2 overflow-hidden rounded border border-zinc-800 bg-zinc-950">
          <ShipPreview shipId={shipId} />
        </div>
      </div>
    </main>
  );
}
