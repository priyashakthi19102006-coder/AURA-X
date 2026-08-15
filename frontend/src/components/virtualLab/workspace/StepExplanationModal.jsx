export default function StepExplanationModal({

    open,

    onClose,

    loading,

    explanation

}) {

    if (!open) return null;

    return (

        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">

            <div className="bg-slate-900 rounded-3xl w-[700px] max-w-[90%] p-8">

                <div className="flex justify-between items-center">

                    <h2 className="text-3xl font-bold">

                        🤖 AURA X Explanation

                    </h2>

                    <button
                        onClick={onClose}
                        className="text-red-400 text-2xl"
                    >
                        ✕
                    </button>

                </div>

                <div className="mt-8">

                    {loading ? (

                        <div>

                            Generating explanation...

                        </div>

                    ) : (

                        <div className="whitespace-pre-line text-slate-300 leading-8">

                            {explanation}

                        </div>

                    )}

                </div>

            </div>

        </div>

    );

}