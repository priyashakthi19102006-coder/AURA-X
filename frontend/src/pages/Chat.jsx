import { useState } from "react";

import ChatSidebar from "../components/chat/ChatSidebar";
import ChatMessages from "../components/chat/ChatMessages";
import ChatInput from "../components/chat/ChatInput";

function Chat() {
  const [messages, setMessages] = useState([]);
  const [conversationId, setConversationId] = useState(null);
  const [loading, setLoading] = useState(false);

  return (
    <div className="h-screen bg-slate-950 text-white flex">
      <ChatSidebar
        conversationId={conversationId}
        setConversationId={setConversationId}
        setMessages={setMessages}
      />

      <div className="flex flex-col flex-1">
        <ChatMessages
          messages={messages}
          loading={loading}
        />

        <ChatInput
          setMessages={setMessages}
          conversationId={conversationId}
          loading={loading}
          setLoading={setLoading}
        />
      </div>
    </div>
  );
}

export default Chat;