function Card({

    children,
    className = "",
    as: Component = "div",
    ...props

}) {

    return (

        <Component

            {...props}

            className={`
                aura-card
                bg-slate-900/85
                rounded-2xl
                p-8
                shadow-lg
                border
                border-white/10
                hover:border-cyan-300/40
                hover:shadow-cyan-500/10
                transition-all
                duration-300
                motion-reduce:transform-none
                ${className}
            `}

        >

            {children}

        </Component>

    );

}

export default Card;
