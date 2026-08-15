import { playSound } from "../../services/soundManager";

function Button({

    children,
    onClick,
    className = "",
    disabled = false,
    type = "button",
    variant = "primary",
    "aria-label": ariaLabel

}) {
    const variants = {
        primary: "bg-gradient-to-r from-violet-600 to-cyan-500 text-white shadow-lg shadow-violet-950/30 hover:shadow-cyan-500/20",
        secondary: "bg-white/10 text-white hover:bg-white/15 border border-white/10",
        success: "bg-gradient-to-r from-emerald-500 to-cyan-400 text-slate-950",
        danger: "bg-gradient-to-r from-rose-600 to-red-500 text-white",
    };

    return (

        <button

            type={type}

            disabled={disabled}
            aria-label={ariaLabel}

            onClick={(event) => {
                playSound("click");
                onClick?.(event);
            }}

            className={`
                ${variants[variant] || variants.primary}
                disabled:bg-slate-700
                disabled:text-slate-400
                px-6
                py-3
                rounded-xl
                font-semibold
                transition-all
                duration-300
                hover:-translate-y-0.5
                active:scale-[0.98]
                focus-visible:outline
                focus-visible:outline-2
                focus-visible:outline-offset-2
                focus-visible:outline-cyan-300
                ${className}
            `}

        >

            {children}

        </button>

    );

}

export default Button;
