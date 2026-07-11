import { useState } from "react";

import ChatSidebar from "../components/chat/ChatSidebar";
import ChatMessages from "../components/chat/ChatMessages";
import ChatInput from "../components/chat/ChatInput";

function Chat() {
  const [messages, setMessages] = useState([]);

  return (
    <div className="h-screen bg-slate-950 text-white flex">
      <ChatSidebar />

      <div className="flex flex-col flex-1">
        <ChatMessages messages={messages} />

        <ChatInput
          messages={messages}
          setMessages={setMessages}
        />
      </div>
    </div>
  );
}

export default Chat;