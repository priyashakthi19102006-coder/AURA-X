function ChatMessages({ messages }) {

  return (

    <div className="flex-1 overflow-y-auto p-8 space-y-6">

      {messages.length === 0 ? (

        <h1 className="text-4xl font-bold text-slate-500 text-center mt-52">
          Ask me anything...
        </h1>

      ) : (

        messages.map((msg, index) => (

          <div key={index}>

            <div className="flex justify-end mb-3">

              <div className="bg-violet-600 px-5 py-3 rounded-2xl max-w-xl">
                {msg.user}
              </div>

            </div>

            <div className="flex justify-start">

              <div className="bg-slate-800 px-5 py-3 rounded-2xl max-w-xl">
                {msg.ai}
              </div>

            </div>

          </div>

        ))

      )}

    </div>

  );

}

export default ChatMessages;