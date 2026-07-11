import { useState } from "react";

import ChatSidebar from "../components/chat/ChatSidebar";
import ChatMessages from "../components/chat/ChatMessages";
import ChatInput from "../components/chat/ChatInput";

function Chat() {
  const [messages, setMessages] = useState([]);
  const [conversationId, setConversationId] = useState(null);

  return (
    <div className="h-screen bg-slate-950 text-white flex">
      <ChatSidebar
        setConversationId={setConversationId}
        setMessages={setMessages}
      />

      <div className="flex flex-col flex-1">
        <ChatMessages messages={messages} />

        <ChatInput
          messages={messages}
          setMessages={setMessages}
          conversationId={conversationId}
        />
      </div>
    </div>
  );
}

export default Chat;