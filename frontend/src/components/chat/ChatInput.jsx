import { useState } from "react";
import API from "../../services/api";

function ChatInput({
  messages,
  setMessages,
  conversationId,
}) {
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function sendMessage() {

    if (!conversationId) {
      alert("Please create a new chat first.");
      return;
    }

    if (loading) return;

    if (!message.trim()) return;

    setLoading(true);

    try {
      const userMessage = message;

      setMessage("");

      const user = JSON.parse(localStorage.getItem("user"));

      const response = await API.post("/chat", {
          conversation_id: conversationId,
          user_id: user.id,
          message: userMessage,
      });

      setMessages((previousMessages) => [
        ...previousMessages,
        {
          user: userMessage,
          ai: response.data.reply,
        },
      ]);
    } catch (error) {
      alert("Failed to connect to AURA X");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="border-t border-slate-800 p-5">

      <div className="flex gap-4">

        <input
          type="text"
          placeholder="Message AURA X..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              sendMessage();
            }
          }}
          className="flex-1 bg-slate-800 rounded-xl p-4 outline-none"
        />

        <button
          onClick={sendMessage}
          disabled={loading}
          className="bg-violet-600 px-8 rounded-xl hover:bg-violet-700 disabled:opacity-50"
        >
          {loading ? "Thinking..." : "Send"}
        </button>

      </div>

    </div>
  );
}

export default ChatInput;