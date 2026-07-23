import { useEffect, useState } from "react";
import API from "../../services/api";

function ChatSidebar({
  conversationId,
  setConversationId,
  setMessages,
}) {

  const [conversations, setConversations] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [newTitle, setNewTitle] = useState("");

  const filteredConversations = conversations.filter((conversation) =>
    conversation.title
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

  async function loadConversations() {

    const user = JSON.parse(localStorage.getItem("user"));

    try {

      const response = await API.get(
        `/conversations/${user.id}`
      );

      setConversations(response.data.conversations);

    } catch {

      alert("Failed to load conversations.");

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

    } catch {

      alert("Failed to create conversation.");

    }

  }

  async function deleteConversation(conversationId) {

    const confirmDelete = window.confirm(
      "Are you sure you want to delete this conversation?"
    );

    if (!confirmDelete) return;

    try {

      await API.delete(`/conversation/${conversationId}`);

      setMessages([]);
      setConversationId(null);

      loadConversations();

    } catch {

      alert("Failed to delete conversation.");

    }

  }

  async function renameConversation(conversationId) {

    if (!newTitle.trim()) {
      setEditingId(null);
      return;
    }

    try {

      await API.put(`/conversation/${conversationId}`, {
        title: newTitle,
      });

      setEditingId(null);
      loadConversations();

    } catch {

      alert("Failed to rename conversation.");

    }

  }

  useEffect(() => {

    const timerId = setTimeout(() => {
      loadConversations();
    }, 0);

    return () => clearTimeout(timerId);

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

      <div className="mt-4">

        <input
          type="text"
          placeholder="🔍 Search conversations..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-slate-800 text-white rounded-xl p-3 outline-none border border-slate-700 focus:border-violet-500"
        />

      </div>

      <div className="mt-8 space-y-3">

        {filteredConversations.map((conversation) => (

          <div
            key={conversation.id}
            className={`flex items-center justify-between p-3 rounded-lg transition-all duration-200 ${
              conversationId === conversation.id
                ? "bg-violet-700 border border-violet-500"
                : "bg-slate-800 hover:bg-slate-700"
            }`}
          >

            <div className="flex-1">

              {editingId === conversation.id ? (

                <input
                  autoFocus
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  onBlur={() => renameConversation(conversation.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      renameConversation(conversation.id);
                    }
                  }}
                  className="w-full bg-slate-700 rounded px-2 py-1 outline-none"
                />

              ) : (

                <div
                  onClick={() => loadMessages(conversation.id)}
                  className="cursor-pointer"
                >
                  {conversation.title}
                </div>

              )}

            </div>

            <button
              onClick={() => {
                setEditingId(conversation.id);
                setNewTitle(conversation.title);
              }}
              className="mr-2 text-yellow-400 hover:text-yellow-300"
              title="Rename"
            >
              ✏️
            </button>

            <button
              onClick={() => deleteConversation(conversation.id)}
              className="ml-3 text-red-400 hover:text-red-600"
              title="Delete Conversation"
            >
              🗑
            </button>

          </div>

        ))}

        {filteredConversations.length === 0 && (

          <div className="text-center text-slate-500 mt-8">
            No conversations found.
          </div>

        )}

      </div>

    </div>

  );

}

export default ChatSidebar;