"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { SHIP_SHEETS, STAT_REFERENCE, type ShipStats } from "@/game/entities/PlayerShip";

// The 3D ship preview is WebGL: it must never render on the server -> ssr: false.
const ShipPreview = dynamic(() => import("@/components/game/ShipPreview"), { ssr: false });

// Ship list from the single source of truth (SHIP_SHEETS in game/entities/PlayerShip.ts):
// no hardcoded number in this menu — tuning a stat there updates this screen automatically.
// The ids must stay valid keys of modelRegistry (Entities.tsx) for the 3D preview.
const SHIP_IDS = Object.keys(SHIP_SHEETS);

const BUTTON =
  "w-64 rounded border border-zinc-700 px-6 py-3 text-lg tracking-widest " +
  "transition-colors hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40";

const ARROW =
  "rounded border border-zinc-700 px-4 py-2 text-2xl transition-colors hover:bg-zinc-800";

// ShipSelectMenu.tsx — the ship selection screen, opened by MainMenu (VOL LIBRE).
// Layout: left = ship name with prev/next arrows + characteristics one under the other,
// right = the 3D model. LANCER starts the game: /play?ship=<id>.
export default function ShipSelectMenu({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const [index, setIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null); // nothing selected yet -> LANCER disabled
  const shipId = SHIP_IDS[index];
  const ship: ShipStats = SHIP_SHEETS[shipId];
  // Numeric stats as horizontal bars: the raw value sits inside the bar, the track is 0..100%.
  // 100% = STAT_REFERENCE (absolute scale, defined next to SHIP_SHEETS — no number here).
  const statRows: { label: string; key: "thrustPower" | "maxSpeed" | "turnPower" | "maxTurnRate" }[] = [
    { label: "Poussée", key: "thrustPower" },
    { label: "Vitesse max", key: "maxSpeed" },
    { label: "Accélération angulaire", key: "turnPower" },
    { label: "Vitesse de rotation max", key: "maxTurnRate" },
  ];
  // Track width in CSS units: the gradient is anchored to the FULL track (background-size),
  // so the fill reveals a slice of it — yellow at low values, green near 100%.
  const BAR_TRACK_WIDTH = "16rem";
  const BAR_GRADIENT = "linear-gradient(to right, #eab308, #f97316 55%, #16a34a)";
  // Circular navigation, written as plain sentences: prev goes back, or wraps to the
  // last ship from the first one; next goes forward, or wraps to the first from the last.
  // setIndex((i) => ...) receives the CURRENT index from React — no closure on `index`.
  const prev = () => setIndex((i) => (i > 0 ? i - 1 : SHIP_IDS.length - 1));
  const next = () => setIndex((i) => (i < SHIP_IDS.length - 1 ? i + 1 : 0));
  const select = () => setSelectedId(shipId); // called by clicking the 3D model (onSelect)

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 bg-black text-zinc-100">
      <h1 className="text-3xl font-bold tracking-widest">CHOISIS TON VAISSEAU</h1>
      <div className="flex w-full max-w-6xl items-center gap-8 px-8">
        {/* left: name + arrows, then characteristics one under the other */}
        <div className="flex w-3/5 flex-col items-start gap-6">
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
            {statRows.map((currentStatRow) => {
              const currentStatValue = ship[currentStatRow.key];
              const currentPercent = Math.round((currentStatValue / STAT_REFERENCE[currentStatRow.key]) * 100);
              return (
                <li key={currentStatRow.label} className="flex items-center gap-4">
                  <span className="w-52 shrink-0 text-zinc-400">{currentStatRow.label}</span>
                  <div
                    className="relative h-5 overflow-hidden rounded bg-zinc-800"
                    style={{ width: BAR_TRACK_WIDTH }}
                  >
                    <div
                      className="h-full"
                      style={{
                        width: currentPercent + "%",
                        backgroundImage: BAR_GRADIENT,
                        backgroundSize: BAR_TRACK_WIDTH + " 100%",
                        backgroundRepeat: "no-repeat",
                      }}
                    />
                    <span
                      className="absolute inset-0 flex items-center justify-center font-mono text-xs text-white"
                      style={{ textShadow: "0 1px 2px rgba(0,0,0,0.9)" }}
                    >
                      {currentStatValue}
                    </span>
                  </div>
                </li>
              );
            })}
            <li className="flex gap-4">
              <span className="w-52 shrink-0 text-zinc-400">Profil</span>
              <span>{ship.profile}</span>
            </li>
          </ul>
        </div>
        {/* right: hint above, then the 3D model (slow turntable) — blue frame when selected */}
        <div className="flex w-3/5 flex-col items-center gap-2">
          <p className="text-sm text-zinc-400">CLIQUE SUR LE VAISSEAU POUR LE SÉLECTIONNER</p>
          <div
            className={
              "h-[260px] w-full overflow-hidden rounded border bg-zinc-950 " +
              (selectedId === shipId ? "border-blue-500" : "border-zinc-800")
            }
          >
            <ShipPreview shipId={shipId} onSelect={select} />
          </div>
        </div>
      </div>
      {/* bottom, centered: launch / back */}
      <div className="mt-16 flex justify-center gap-4">
        <button
          onClick={() => router.push("/play?ship=" + selectedId)}
          disabled={selectedId === null}
          className={BUTTON}
        >
          LANCER
        </button>
        <button onClick={onClose} className={BUTTON}>
          RETOUR
        </button>
      </div>
    </main>
  );
}
