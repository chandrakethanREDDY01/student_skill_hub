import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { sendChatMessage } from '../api/client';
import ReactMarkdown from "react-markdown";

export default function ChatSidebar() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: "## Career Assistant\n\nAsk me about skills, roadmap, or job roles."
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    const text = input.trim();
    if (!text || loading) return;

    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: text }]);
    setLoading(true);

    try {
      const next = [...messages, { role: 'user', content: text }];
      const { reply } = await sendChatMessage(
        next.map(x => ({ role: x.role, content: x.content }))
      );

      setMessages(prev => [...prev, { role: 'assistant', content: reply }]);

    } catch {
      setMessages(prev => [
        ...prev,
        { role: 'assistant', content: "## Error\nServer not reachable." }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* FLOAT BUTTON */}
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full 
        bg-gradient-to-r from-indigo-500 to-purple-600 
        text-white shadow-xl hover:scale-110 transition"
      >
        💬
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ x: 400 }}
            animate={{ x: 0 }}
            exit={{ x: 400 }}
            className="fixed top-0 right-0 z-50 w-full max-w-md h-full 
            bg-[#0f172a] border-l border-white/10 flex flex-col shadow-2xl"
          >
            {/* HEADER */}
            <div className="flex justify-between items-center p-4 border-b border-white/10">
              <h2 className="text-white font-semibold">
                🤖 Career Assistant
              </h2>
              <button onClick={() => setOpen(false)} className="text-gray-400">
                ✕
              </button>
            </div>

            {/* MESSAGES */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">

              {messages.map((msg, i) => (
                <div
                  key={i}
                  className={`flex items-start gap-2 ${
                    msg.role === 'user' ? 'justify-end' : 'justify-start'
                  }`}
                >
                  {/* Avatar */}
                  {msg.role === 'assistant' && (
                    <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center text-xs">
                      AI
                    </div>
                  )}

                  {/* Message */}
                  <div
                    className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm 
                    ${
                      msg.role === 'user'
                        ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white'
                        : 'bg-white/10 text-gray-200 backdrop-blur-md'
                    }`}
                  >
                    <ReactMarkdown
                      components={{
                        h2: ({ children }) => (
                          <h2 className="font-bold text-indigo-300 mb-2">
                            {children}
                          </h2>
                        ),
                        li: ({ children }) => (
                          <li className="ml-4 list-disc text-gray-300">
                            {children}
                          </li>
                        ),
                        strong: ({ children }) => (
                          <span className="text-indigo-400 font-semibold">
                            {children}
                          </span>
                        )
                      }}
                    >
                      {msg.content}
                    </ReactMarkdown>
                  </div>

                  {msg.role === 'user' && (
                    <div className="w-8 h-8 rounded-full bg-purple-500 flex items-center justify-center text-xs">
                      You
                    </div>
                  )}
                </div>
              ))}

              {/* LOADING */}
              {loading && (
                <div className="text-gray-400 text-sm">Typing...</div>
              )}

              <div ref={bottomRef} />
            </div>

            {/* INPUT */}
            <div className="p-4 border-t border-white/10">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSend();
                }}
                className="flex gap-2"
              >
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask about skills, roadmap..."
                  className="flex-1 px-4 py-3 rounded-xl 
                  bg-[#1e293b] text-white border border-white/10 
                  focus:border-indigo-500 outline-none"
                />

                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-3 rounded-xl 
                  bg-indigo-500 hover:bg-indigo-600 text-white"
                >
                  Send
                </button>
              </form>
            </div>

          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}