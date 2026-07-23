function Button({

    children,
    onClick,
    className = "",
    disabled = false,
    type = "button"

}) {

    return (

        <button

            type={type}

            disabled={disabled}

            onClick={onClick}

            className={`
                bg-violet-600
                hover:bg-violet-700
                disabled:bg-slate-700
                px-6
                py-3
                rounded-xl
                font-semibold
                transition
                duration-300
                ${className}
            `}

        >

            {children}

        </button>

    );

}

export default Button;