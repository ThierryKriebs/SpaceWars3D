"use client";

import dynamic from "next/dynamic";

// The 3D editor stage is WebGL: it must never render on the server -> ssr: false.
const ShipEditor = dynamic(() => import("@/components/game/ShipEditor"), { ssr: false });
// ShipEditor = dynamic(() put ShipEditor in its own file and load it only when needed
// ssr: false => rendering only on the client, because WebGL never renders on the server. The editor is heavy and slow to load, so we want to avoid loading it on the server..


export default function Page() {
  return (
    <div className="bg-black">
      <ShipEditor />
      {/* 2D overlay above the Canvas */}
      <main className="pointer-events-none absolute inset-0 flex min-h-screen flex-col items-center justify-start bg-transparent p-2 text-zinc-100">
        <h1 className="text-3xl font-bold tracking-widest">Editeur de vaisseau</h1>
      </main>
    </div>
  );
}
