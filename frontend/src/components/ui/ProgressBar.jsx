function ProgressBar({

    value,
    className = ""

}) {
    const safeValue = Math.max(0, Math.min(Number(value) || 0, 100));

    return (

        <div className={`h-4 w-full overflow-hidden rounded-full bg-slate-800/90 ring-1 ring-white/10 ${className}`}>

            <div

                className="h-full rounded-full bg-gradient-to-r from-violet-500 via-blue-500 to-cyan-300 shadow-[0_0_18px_rgba(34,211,238,0.35)] transition-all duration-700"

                style={{
                    width: `${safeValue}%`
                }}

            />

        </div>

    );

}

export default ProgressBar;
