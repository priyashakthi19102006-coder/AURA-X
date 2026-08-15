function SectionTitle({

    title,
    subtitle

}) {

    return (

        <div className="mb-8">

            <h2 className="text-3xl font-bold text-white md:text-4xl">

                {title}

            </h2>

            {

                subtitle && (

                    <p className="mt-3 max-w-3xl text-slate-300">

                        {subtitle}

                    </p>

                )

            }

        </div>

    );

}

export default SectionTitle;
