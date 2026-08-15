import { useState } from "react";

export default function AIChat({ onSend }) {

    const [message, setMessage] = useState("");

    const submit = () => {

        if (!message.trim()) return;

        onSend(message);

        setMessage("");

    };

    return (

        <div className="space-y-4">

            <textarea
                className="w-full rounded-xl bg-slate-800 p-4 text-white"
                rows={4}
                placeholder="Ask AURA X about this experiment..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
            />

            <button
                onClick={submit}
                className="bg-blue-600 hover:bg-blue-700 rounded-xl px-6 py-3"
            >
                Ask AURA X
            </button>

        </div>

    );

}
