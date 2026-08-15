import { useEffect, useRef, useState } from "react";

import ChatBubble from "./chat/ChatBubble";
import ChatInput from "./chat/ChatInput";
import TypingIndicator from "./chat/TypingIndicator";

import { buildExperimentContext } from "../../../utils/buildExperimentContext";
import { askExperimentAI } from "../../../services/aiService";

export default function AIAssistantPanel({ experiment }) {
  const bottomRef = useRef(null);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "Hello! I'm AURA X. Ask me anything about this experiment.",
    },
  ]);

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading]);

  const handleQuestion = async (question) => {
    setMessages((prev) => [
      ...prev,
      {
        role: "user",
        content: question,
      },
    ]);

    setLoading(true);

    const context = buildExperimentContext(experiment);

    console.log(context);

    try {
      const answer = await askExperimentAI(question, context, messages);

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: answer,
        },
      ]);
    } catch (error) {
      console.error(error);

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Sorry, I couldn't reach the AI server.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[650px]">
      <div className="flex-1 overflow-y-auto bg-slate-900 rounded-2xl p-6">
        {messages.map((msg, index) => (
          <ChatBubble key={index} role={msg.role} content={msg.content} />
        ))}

        {loading && <TypingIndicator />}
        <div ref={bottomRef}></div>
      </div>

      <ChatInput onSend={handleQuestion} />
    </div>
  );
}
