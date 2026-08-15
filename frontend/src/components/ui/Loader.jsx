function Loader() {

    return (

        <div className="flex flex-col justify-center items-center py-16 text-slate-300">

            <div className="relative h-14 w-14">
                <div className="absolute inset-0 rounded-full border border-cyan-400/25" />
                <div className="absolute inset-1 animate-spin rounded-full border-4 border-violet-500 border-t-cyan-300" />
                <div className="absolute inset-5 rounded-full bg-cyan-300 shadow-lg shadow-cyan-400/40" />
            </div>

            <p className="mt-4 text-sm tracking-[0.25em] text-slate-400">AURA X LOADING</p>

        </div>

    );

}

export default Loader;
