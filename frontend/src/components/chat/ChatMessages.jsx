import { useEffect, useRef } from "react";

function ChatMessages({ messages, loading }) {

  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading]);

  return (

    <div className="flex-1 overflow-y-auto p-8 space-y-6">

      {messages.length === 0 && !loading ? (

        <h1 className="text-4xl font-bold text-slate-500 text-center mt-52">
          Ask me anything...
        </h1>

      ) : (

        messages.map((msg, index) => (

          <div key={index}>

            {/* User */}

            <div className="flex justify-end mb-3">

              <div className="bg-violet-600 px-5 py-3 rounded-2xl max-w-xl">
                {msg.user}
              </div>

            </div>

            {/* AI */}

            <div className="flex justify-start">

              <div className="bg-slate-800 px-5 py-3 rounded-2xl max-w-xl">
                {msg.ai}
              </div>

            </div>

          </div>

        ))

      )}

      {loading && (

        <div className="flex justify-start">

          <div className="bg-slate-800 rounded-2xl px-5 py-4">

            <div className="flex items-center gap-2">

              <span className="text-violet-400 font-semibold">
                AURA X
              </span>

              <div className="flex gap-1">

                <div className="w-2 h-2 bg-violet-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-violet-400 rounded-full animate-bounce delay-100"></div>
                <div className="w-2 h-2 bg-violet-400 rounded-full animate-bounce delay-200"></div>

              </div>

            </div>

          </div>

        </div>

      )}

      <div ref={messagesEndRef}></div>

    </div>

  );

}

export default ChatMessages;