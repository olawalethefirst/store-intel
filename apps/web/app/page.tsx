export default function Home() {
  return (
    <main className="flex min-h-screen flex-col justify-center bg-stone-950 px-6 py-20 text-stone-50 sm:px-10">
      <div className="mx-auto w-full max-w-4xl rounded-3xl border border-stone-800 bg-stone-900/80 p-10 shadow-2xl shadow-black/30 backdrop-blur">
        <p className="text-sm uppercase tracking-[0.3em] text-stone-400">
          StoreIntel
        </p>
        <h1 className="mt-6 max-w-2xl text-4xl font-semibold tracking-tight text-stone-50 sm:text-5xl">
          Workspace implementation starts from the product slices, not starter templates.
        </h1>
        <p className="mt-6 max-w-2xl text-base leading-8 text-stone-300 sm:text-lg">
          The web app baseline is now intentionally minimal. Build the authenticated
          manager workspace, dashboard, and operational flows from the owned MVP and
          implementation documents.
        </p>
      </div>
    </main>
  );
}
