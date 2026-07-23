function ProgressBar({

    value

}) {

    return (

        <div className="w-full bg-slate-800 rounded-full h-4">

            <div

                className="bg-violet-500 h-4 rounded-full transition-all duration-500"

                style={{
                    width: `${value}%`
                }}

            />

        </div>

    );

}

export default ProgressBar;