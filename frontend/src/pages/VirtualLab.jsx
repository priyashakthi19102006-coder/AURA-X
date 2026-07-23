import React from "react";
import { useNavigate } from "react-router-dom";
export default function VirtualLab() {
    const navigate = useNavigate();
    return (
        <div className="min-h-screen bg-slate-900 text-white p-8">

            <div className="bg-gradient-to-r from-blue-700 to-purple-700 rounded-3xl p-10 shadow-xl">

                <h1 className="text-5xl font-bold">

                    AURA Virtual Lab

                </h1>

                <p className="text-lg mt-4 text-gray-200">

                    Interactive AI-powered engineering laboratories for practical learning.

                </p>

                <div className="grid grid-cols-3 gap-6 mt-10">

                    <div className="bg-white/10 rounded-2xl p-6">

                        <h2 className="text-3xl font-bold">

                            12

                        </h2>

                        <p>

                            Departments

                        </p>

                    </div>

                    <div className="bg-white/10 rounded-2xl p-6">

                        <h2 className="text-3xl font-bold">

                            250+

                        </h2>

                        <p>

                            Experiments

                        </p>

                    </div>

                    <div className="bg-white/10 rounded-2xl p-6">

                        <h2 className="text-3xl font-bold">

                            24/7

                        </h2>

                        <p>

                            AI Assistant

                        </p>

                    </div>

                </div>

                <div className="flex gap-6 mt-8">

                    <button className="bg-white text-blue-700 px-6 py-3 rounded-xl font-bold">

                        Explore Labs

                    </button>

                    <button className="bg-blue-900 px-6 py-3 rounded-xl font-bold">

                        &#x25B6; Continue Practical

                    </button>

                </div>

            </div>

            <div className="mt-8">

                <input
                    type="text"
                    placeholder="Search Experiments..."
                    className="w-full p-4 rounded-xl bg-slate-800"
                />

            </div>

            <h2 className="text-2xl font-bold mt-10">
                Categories
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">

                {/* Robotics */}

                <div className="bg-slate-800 hover:bg-slate-700 rounded-2xl p-6 shadow-lg transition">

                    <h2 className="text-2xl font-bold">

                        Robotics

                    </h2>

                    <p className="text-gray-400 mt-2">

                        AI Powered Robotics Lab

                    </p>

                    <div className="mt-5 space-y-2 text-sm">

                        <p> 32 Experiments</p>

                        <p> AI Viva</p>

                        <p> Auto Lab Report</p>

                    </div>

                    <button
                        onClick={() => navigate("/virtual-lab/robotics")}
                        className="mt-6 w-full bg-blue-600 hover:bg-blue-700 py-2 rounded-xl">

                        Open Department

                    </button>

                </div>

                {/* IoT */}

                <div className="bg-slate-800 hover:bg-slate-700 rounded-2xl p-6 shadow-lg transition">

                    <h2 className="text-2xl font-bold">

                        Internet of Things

                    </h2>

                    <p className="text-gray-400 mt-2">

                        Arduino  ESP32  Raspberry Pi

                    </p>

                    <div className="mt-5 space-y-2 text-sm">

                        <p> 28 Experiments</p>

                        <p> Sensor Simulation</p>

                        <p>AI Evaluation</p>

                    </div>

                    <button
                        onClick={() => navigate("/virtual-lab/iot")}
                        className="mt-6 w-full bg-green-600 hover:bg-green-700 py-2 rounded-xl">

                        Open Department

                    </button>

                </div>

                {/* Programming */}

                <div className="bg-slate-800 hover:bg-slate-700 rounded-2xl p-6 shadow-lg transition">

                    <h2 className="text-2xl font-bold">

                        Programming

                    </h2>

                    <p className="text-gray-400 mt-2">

                        Python  C  Java  DSA

                    </p>

                    <div className="mt-5 space-y-2 text-sm">

                        <p> Coding Playground</p>

                        <p> AI Code Review</p>

                        <p> Coding Challenges</p>

                    </div>

                    <button
                        onClick={() => navigate("/virtual-lab/programming")}
                        className="mt-6 w-full bg-purple-600 hover:bg-purple-700 py-2 rounded-xl">

                        Open Department

                    </button>

                </div>

                {/* AI */}

                <div className="bg-slate-800 hover:bg-slate-700 rounded-2xl p-6 shadow-lg transition">

                    <h2 className="text-2xl font-bold">

                        AI Artificial Intelligence

                    </h2>

                    <p className="text-gray-400 mt-2">

                        Machine Learning & Deep Learning

                    </p>

                    <div className="mt-5 space-y-2 text-sm">

                        <p> 25 Experiments</p>

                        <p> Model Training</p>

                        <p> AI Evaluation</p>

                    </div>

                    <button
                        onClick={() => navigate("/virtual-lab/ai")}
                        className="mt-6 w-full bg-pink-600 hover:bg-pink-700 py-2 rounded-xl">

                        Open Department

                    </button>

                </div>

                {/* DBMS */}

                <div className="bg-slate-800 hover:bg-slate-700 rounded-2xl p-6 shadow-lg transition">

                    <h2 className="text-2xl font-bold">

                        Database Systems

                    </h2>

                    <p className="text-gray-400 mt-2">

                        SQL & Database Experiments

                    </p>

                    <div className="mt-5 space-y-2 text-sm">

                        <p> SQL Playground</p>

                        <p> Query Practice</p>

                        <p> Result Analysis</p>

                    </div>

                    <button
                        onClick={() => navigate("/virtual-lab/dbms")}
                        className="mt-6 w-full bg-orange-600 hover:bg-orange-700 py-2 rounded-xl">

                        Open Department

                    </button>

                </div>

                {/* Networks */}

                <div className="bg-slate-800 hover:bg-slate-700 rounded-2xl p-6 shadow-lg transition">

                    <h2 className="text-2xl font-bold">

                        Computer Networks

                    </h2>

                    <p className="text-gray-400 mt-2">

                        Networking Simulation Lab

                    </p>

                    <div className="mt-5 space-y-2 text-sm">

                        <p> Packet Tracing</p>

                        <p> Routing Practice</p>

                        <p> Network Analysis</p>

                    </div>

                    <button

                        onClick={() => navigate("/virtual-lab/networks")}

                        className="mt-6 w-full bg-blue-600 hover:bg-blue-700 py-2 rounded-xl"

                    >

                        Open Department

                    </button>

                </div>

            </div>

            <div className="mt-12">
                <h2 className="text-3xl font-bold">&#x25B6; Continue Practical</h2>
                <div className="mt-6 rounded-3xl bg-gradient-to-r from-indigo-700 to-blue-700 p-8">
                    <h3 className="text-2xl font-bold">Servo Motor Speed Control</h3>
                    <p className="mt-2 text-gray-200">Progress: 72%</p>
                    <div className="mt-5 h-3 w-full rounded-full bg-gray-700">
                        <div className="h-3 rounded-full bg-green-400" style={{ width: "72%" }} />
                    </div>
                    <button className="mt-6 rounded-xl bg-white px-6 py-3 font-bold text-black">Continue Experiment</button>
                </div>
            </div>

            {/* Progress */}
            <div className="mt-12">
                <h2 className="text-3xl font-bold">&#x1F4CA; Your Progress</h2>
                <div className="mt-6 grid grid-cols-2 gap-6 md:grid-cols-4">
                    <div className="rounded-2xl bg-slate-800 p-6 text-center"><h3 className="text-4xl font-bold">15</h3><p>Completed Labs</p></div>
                    <div className="rounded-2xl bg-slate-800 p-6 text-center"><h3 className="text-4xl font-bold">91%</h3><p>Average Score</p></div>
                    <div className="rounded-2xl bg-slate-800 p-6 text-center"><h3 className="text-4xl font-bold">6</h3><p>Certificates</p></div>
                    <div className="rounded-2xl bg-slate-800 p-6 text-center"><h3 className="text-4xl font-bold">48</h3><p>Hours Practiced</p></div>
                </div>
            </div>

            {/* Recommended */}
            <div className="mt-12">
                <h2 className="text-3xl font-bold">&#x1F525; Recommended Experiments</h2>
                <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
                    <div className="rounded-2xl bg-slate-800 p-6"><h3 className="text-xl font-bold">Arduino LED Blink</h3><p className="text-gray-400">Easy &bull; 20 mins</p><button className="mt-5 rounded-xl bg-blue-600 px-4 py-2">Start</button></div>
                    <div className="rounded-2xl bg-slate-800 p-6"><h3 className="text-xl font-bold">ESP32 WiFi</h3><p className="text-gray-400">Medium &bull; 35 mins</p><button className="mt-5 rounded-xl bg-green-600 px-4 py-2">Start</button></div>
                    <div className="rounded-2xl bg-slate-800 p-6"><h3 className="text-xl font-bold">Object Detection</h3><p className="text-gray-400">Hard &bull; 60 mins</p><button className="mt-5 rounded-xl bg-purple-600 px-4 py-2">Start</button></div>
                </div>
            </div>

            {/* Latest */}
            <div className="mt-12 mb-16">
                <h2 className="text-3xl font-bold">&#x1F3C6; Latest Experiments</h2>
                <div className="mt-6 space-y-4">
                    <div className="flex justify-between rounded-xl bg-slate-800 p-5"><span>Robotics Arm Simulation</span><button className="rounded-lg bg-blue-600 px-4 py-2">Open</button></div>
                    <div className="flex justify-between rounded-xl bg-slate-800 p-5"><span>Smart Traffic IoT</span><button className="rounded-lg bg-blue-600 px-4 py-2">Open</button></div>
                    <div className="flex justify-between rounded-xl bg-slate-800 p-5"><span>CNN Image Classification</span><button className="rounded-lg bg-blue-600 px-4 py-2">Open</button></div>
                </div>
            </div>

        </div>
    );
}
