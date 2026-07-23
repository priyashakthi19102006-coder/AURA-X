function Card({

    children,
    className = "",
    ...props

}) {

    return (

        <div

            {...props}

            className={`
                bg-slate-900
                rounded-3xl
                p-8
                shadow-lg
                border
                border-slate-800
                hover:border-violet-500
                hover:shadow-violet-500/20
                transition-all
                duration-300
                ${className}
            `}

        >

            {children}

        </div>

    );

}

export default Card;