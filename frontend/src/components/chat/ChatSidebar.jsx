function ChatSidebar() {
  return (
    <div className="w-72 bg-slate-900 border-r border-slate-800 p-5">

      <h2 className="text-2xl font-bold text-violet-500 mb-8">
        AURA X
      </h2>

      <button className="w-full bg-violet-600 py-3 rounded-xl hover:bg-violet-700">
        + New Chat
      </button>

      <div className="mt-8 space-y-3">

        <div className="bg-slate-800 p-3 rounded-lg cursor-pointer">
          Chat 1
        </div>

        <div className="bg-slate-800 p-3 rounded-lg cursor-pointer">
          Chat 2
        </div>

      </div>

    </div>
  );
}

export default ChatSidebar;