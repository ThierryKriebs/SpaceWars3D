// page.tsx — the ship editor entry point (/ship-editor). For now it only says its name;
// the 3D stage (components/game/ShipEditor.tsx) will be branched here in a later step.
export default function Page() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-black text-zinc-100">
      <h1 className="text-3xl font-bold tracking-widest">Editeur de vaisseau</h1>
    </main>
  );
}
