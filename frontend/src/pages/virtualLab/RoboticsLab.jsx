import React from "react";

export default function RoboticsLab() {

    const beginner = [
        {
            title: "LED Blinking Robot",
            duration: "20 mins"
        },
        {
            title: "Line Follower Robot",
            duration: "30 mins"
        },
        {
            title: "Obstacle Avoidance Robot",
            duration: "40 mins"
        }
    ];

    const intermediate = [
        {
            title: "Servo Motor Control",
            duration: "35 mins"
        },
        {
            title: "Bluetooth Robot",
            duration: "45 mins"
        },
        {
            title: "Robotic Arm",
            duration: "60 mins"
        }
    ];

    const advanced = [
        {
            title: "ROS Navigation",
            duration: "90 mins"
        },
        {
            title: "SLAM Robot",
            duration: "120 mins"
        },
        {
            title: "AI Vision Robot",
            duration: "150 mins"
        }
    ];

    return (

        <div className="min-h-screen bg-slate-900 text-white p-8">

            <h1 className="text-5xl font-bold">

                🤖 Robotics Virtual Lab

            </h1>

            <p className="text-gray-400 mt-3">

                Learn Robotics through interactive AI practical experiments.

            </p>

            <input

                className="w-full mt-8 p-4 rounded-xl bg-slate-800"

                placeholder="Search Robotics Experiments..."

            />

            <ExperimentSection

                title="⭐ Beginner"

                experiments={beginner}

            />

            <ExperimentSection

                title="⭐⭐ Intermediate"

                experiments={intermediate}

            />

            <ExperimentSection

                title="⭐⭐⭐ Advanced"

                experiments={advanced}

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

                {experiments.map((exp,index)=>(

                    <div

                        key={index}

                        className="bg-slate-800 rounded-2xl p-6 hover:bg-slate-700 transition"

                    >

                        <h3 className="text-xl font-bold">

                            {exp.title}

                        </h3>

                        <p className="text-gray-400 mt-2">

                            Duration : {exp.duration}

                        </p>

                        <div className="mt-6 flex gap-2 flex-wrap">

                            <span className="bg-blue-600 px-3 py-1 rounded-full text-sm">

                                Theory

                            </span>

                            <span className="bg-green-600 px-3 py-1 rounded-full text-sm">

                                Simulation

                            </span>

                            <span className="bg-purple-600 px-3 py-1 rounded-full text-sm">

                                AI Viva

                            </span>

                        </div>

                        <button

                            className="mt-6 w-full bg-blue-600 py-3 rounded-xl hover:bg-blue-700"

                        >

                            Start Experiment

                        </button>

                    </div>

                ))}

            </div>

        </div>

    );

}