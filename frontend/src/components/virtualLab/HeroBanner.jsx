export default function HeroBanner({

    title,

    subtitle

}) {

    return (

        <div className="aura-hero rounded-3xl border border-white/10 p-8 shadow-2xl shadow-slate-950/40 md:p-10">

            <div className="relative z-10 max-w-4xl">
            <p className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-cyan-200">
                Futuristic AI Laboratory
            </p>

            <h1 className="text-4xl font-black text-white md:text-5xl">

                {title}

            </h1>

            <p className="mt-4 max-w-3xl text-lg text-blue-100">

                {subtitle}

            </p>
            </div>

        </div>

    );

}
