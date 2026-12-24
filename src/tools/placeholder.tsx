export default function ToolPlaceholder() {
  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,480px)_minmax(0,1fr)] lg:gap-5">
      <section className="rounded-2xl border-[1.5px] border-slate-900/85 bg-white p-5">
        <p className="text-sm font-semibold text-indigo-600">Coming soon</p>
        <p className="mt-2 text-sm text-slate-600">
          This tool is part of the app shell and has not been built yet. It will run fully offline
          with zero signup once ready.
        </p>
        <div className="mt-5">
          <button
            type="button"
            disabled
            className="min-h-11 w-full cursor-not-allowed rounded-xl border-[1.5px] border-indigo-600/50 bg-indigo-600/50 px-4 py-2.5 text-sm font-semibold text-white"
          >
            Coming soon
          </button>
        </div>
      </section>

      <aside className="mt-4 rounded-2xl border-[1.5px] border-dashed border-slate-900/40 bg-white/75 p-6 text-center text-sm text-slate-500 lg:sticky lg:top-20 lg:mt-0 lg:self-start">
        Output preview will appear here on this device.
      </aside>
    </div>
  );
}
