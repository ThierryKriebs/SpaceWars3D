"use client";

import { useEffect, useState } from "react";
import { state } from "@/game/core/state";
import { KEY_LIST } from "./MainMenu";

// PauseMenu.tsx — the in-game pause overlay (Escape), pure 2D HTML above the Canvas.
// Mirror rule: it only READS the photo (state.paused), never writes it — the Escape
// key itself is captured in game/controls/keyboard.ts, which toggles state.paused.

const BUTTON =
  "w-72 rounded border border-zinc-700 px-6 py-3 text-lg tracking-widest " +
  "transition-colors hover:bg-zinc-800";

export default function PauseMenu() {
  const [paused, setPaused] = useState(false);
  const [showKeys, setShowKeys] = useState(false);
  const [confirmQuit, setConfirmQuit] = useState(false);

  // 2D mirror: outside the Canvas there is no useFrame — a local rAF loop copies the
  // photo's paused flag into React state, once per rendered frame. Closing the pause
  // also resets the sub-screens (keys / quit confirmation) back to the menu root.
  useEffect(() => {
    let raf = 0;
    const read = () => {
      setPaused(state.paused);
      if (!state.paused) {
        setShowKeys(false);
        setConfirmQuit(false);
      }
      raf = requestAnimationFrame(read); // raf => Request Animation Frame Each frame call read() to update the paused state
    };
    raf = requestAnimationFrame(read);
    return () => cancelAnimationFrame(raf); // When this component disappears, don't call me again on the next frame
  }, []);

  if (!paused) return null;

  return (
    <div className="fixed inset-0 z-10 flex flex-col items-center justify-center gap-8 bg-black/80 text-zinc-100">
      <h1 className="text-3xl font-bold tracking-widest">PAUSE</h1>
      {showKeys ? (
        <>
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
        </>
      ) : confirmQuit ? (
        <>
          <p className="max-w-md text-center text-zinc-300">
            La partie sera perdue. Êtes-vous sûr de vouloir retourner au menu principal ?
          </p>
          <button
            onClick={() => {
              // Full reload: drops the in-memory game module (photo, paused flag,
              // spawned player) — the next /play starts fresh, no stale pause.
              window.location.href = "/";
            }}
            className={BUTTON}
          >
            OUI, QUITTER
          </button>
          <button onClick={() => setConfirmQuit(false)} className={BUTTON}>
            NON, RETOUR
          </button>
        </>
      ) : (
        <>
          <button onClick={() => setConfirmQuit(true)} className={BUTTON}>
            MENU PRINCIPAL
          </button>
          <button onClick={() => setShowKeys(true)} className={BUTTON}>
            OPTIONS (voir les touches)
          </button>
        </>
      )}
    </div>
  );
}
