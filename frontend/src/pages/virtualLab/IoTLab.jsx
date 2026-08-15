import React from "react";
import iotExperiments from "../../data/virtualLab/iotExperiments";
import ExperimentCard from "../../components/virtualLab/ExperimentCard";

export default function IoTLab() {

    return (

        <div className="min-h-screen bg-slate-900 text-white p-8">

            <h1 className="text-5xl font-bold">

                📡 IoT Virtual Lab

            </h1>

            <p className="text-gray-400 mt-3">

                Learn IoT through interactive AI practical experiments.

            </p>

            <input

                className="w-full mt-8 p-4 rounded-xl bg-slate-800"
                placeholder="Search IoT Experiments..."

            />

            <ExperimentSection

                title="⭐ Beginner"

                experiments={iotExperiments.beginner}

            />

            <ExperimentSection

                title="⭐⭐ Intermediate"

                experiments={iotExperiments.intermediate}

            />

            <ExperimentSection

                title="⭐⭐⭐ Advanced"

                experiments={iotExperiments.advanced}

            />

        </div>

    );

}

function ExperimentSection({

    title,

    experiments

}) {

    return (

        <div className="mt-12">

            <h2 className="text-3xl font-bold mb-6">

                {title}

            </h2>

            <div className="grid md:grid-cols-3 gap-6">

                {experiments.map((exp) => (

                    <ExperimentCard
                        key={exp.id}
                        title={exp.title}
                        duration={exp.duration}
                        level={exp.level}
                        department="iot"
                        experimentId={exp.id}
                    />

                ))}

            </div>

        </div>

    );

}