import { useState } from "react";

export default function ChatInput({ onSend }) {

    const [message, setMessage] = useState("");

    const send = () => {

        if (!message.trim()) return;

        onSend(message);

        setMessage("");

    };

    return (

        <div className="flex gap-3 mt-4">

            <input
                className="flex-1 rounded-xl bg-slate-800 p-4 text-white outline-none"
                placeholder="Ask AURA X..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={(e) => {
                    if (e.key === "Enter") send();
                }}
            />

            <button
                onClick={send}
                className="bg-blue-600 hover:bg-blue-700 px-6 rounded-xl"
            >
                Send
            </button>

        </div>

    );

}
