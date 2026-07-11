function Topbar() {
  return (
    <div className="flex justify-between items-center bg-slate-900 border-b border-slate-800 px-8 py-5">

      <div>
        <h2 className="text-3xl font-bold text-white">
          Dashboard
        </h2>

        <p className="text-slate-400 mt-1">
          Welcome back to AURA X
        </p>
      </div>

      <div className="flex items-center gap-5">

        <button className="text-2xl">
          🔔
        </button>

        <div className="flex items-center gap-3">

          <div className="w-12 h-12 rounded-full bg-violet-600 flex items-center justify-center text-lg font-bold">
            P
          </div>

          <div>
            <h3 className="font-semibold">
              Priya
            </h3>

            <p className="text-slate-400 text-sm">
              AI Developer
            </p>
          </div>

        </div>

      </div>

    </div>
  );
}

export default Topbar;