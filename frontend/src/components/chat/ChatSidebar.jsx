import { useEffect, useState } from "react";
import API from "../../services/api";

function ChatSidebar({
  setConversationId,
  setMessages,
}) {

  const [conversations, setConversations] = useState([]);

  async function loadConversations() {

    const user = JSON.parse(localStorage.getItem("user"));

    try {

      const response = await API.get(
        `/conversations/${user.id}`
      );

      setConversations(response.data.conversations);

    } catch (error) {

      console.log(error);

    }

  }

  async function loadMessages(conversationId) {

    try {

      const response = await API.get(
        `/messages/${conversationId}`
      );

      setConversationId(conversationId);

      setMessages(response.data.messages);

    } catch (error) {

      console.log(error);

    }

  }

  async function newChat() {

    const user = JSON.parse(localStorage.getItem("user"));

    try {

      const response = await API.post("/conversation", {
        user_id: user.id,
        title: "New Chat",
      });

      setConversationId(
        response.data.conversation_id
      );

      setMessages([]);

      loadConversations();

    } catch (error) {

      alert("Failed to create conversation");

    }

  }

  useEffect(() => {

    loadConversations();

  }, []);

  return (

    <div className="w-72 bg-slate-900 border-r border-slate-800 p-5">

      <h2 className="text-2xl font-bold text-violet-500 mb-8">
        AURA X
      </h2>

      <button
        onClick={newChat}
        className="w-full bg-violet-600 py-3 rounded-xl hover:bg-violet-700"
      >
        + New Chat
      </button>

      <div className="mt-8 space-y-3">

        {conversations.map((conversation) => (

          <div
            key={conversation.id}
            onClick={() => loadMessages(conversation.id)}
            className="bg-slate-800 p-3 rounded-lg cursor-pointer hover:bg-slate-700"
          >
            {conversation.title}
          </div>

        ))}

      </div>

    </div>

  );

}

export default ChatSidebar;