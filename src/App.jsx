import { useState, useRef, useEffect } from "react";
import axios from "axios";
import { IoSend, IoClose } from "react-icons/io5";
import { BsChatDotsFill } from "react-icons/bs";

function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const bottomRef = useRef(null);

  const quickActions = [
    {
      title: "🚗 Ride Support",
      question: "How can I book or cancel a ride?",
    },
    {
      title: "💳 Payments",
      question: "How do payments and refunds work?",
    },
    {
      title: "📦 Deliveries",
      question: "How do I send and track a delivery?",
    },
    {
      title: "❓ FAQs",
      question: "What are the most frequently asked questions?",
    },
  ];

  const handleQuickOption = async (question) => {
    setIsOpen(true);

    const userMsg = {
      role: "user",
      text: question,
    };

    const updated = [...messages, userMsg];

    setMessages(updated);
    setLoading(true);

    try {
      const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

      const apiRes = await axios.post(
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent",
        {
          contents: [
            {
              parts: [
                {
                  text: `You are an AI chatbot for inDrive.
                Answer briefly and professionally in under 50 words.`,
                },
                {
                  text: question,
                },
              ],
            },
          ],
        },
        {
          headers: {
            "x-goog-api-key": API_KEY,
            "Content-Type": "application/json",
          },
        },
      );

      const reply = apiRes.data.candidates[0].content.parts[0].text;

      setMessages([
        ...updated,
        {
          role: "model",
          text: reply,
        },
      ]);
    } catch {
      setMessages([
        ...updated,
        {
          role: "model",
          text: "Something went wrong.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!input.trim() || loading) return;

    const userMsg = {
      role: "user",
      text: input.trim(),
    };

    const updated = [...messages, userMsg];

    setMessages(updated);
    setInput("");
    setLoading(true);

    try {
      const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

      const apiRes = await axios.post(
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent",
        {
          contents: [
            {
              parts: [
                {
                  text: `You are an AI chatbot for inDrive.

                  Rules:
                  - Answer in 1-3 short sentences.
                  - Keep answers under 50 words.
                  - Be direct and accurate.
                  - Don't explain unless asked.
                  - Reply politely and professionally.`,
                },
                {
                  text: userMsg.text,
                },
              ],
            },
          ],
        },
        {
          headers: {
            "x-goog-api-key": API_KEY,
            "Content-Type": "application/json",
          },
        },
      );

      const reply = apiRes.data.candidates[0].content.parts[0].text;

      setMessages([
        ...updated,
        {
          role: "model",
          text: reply,
        },
      ]);
    } catch (err) {
      setMessages([
        ...updated,
        {
          role: "model",
          text: "⚠️ " + err.message,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-green-50 flex items-center justify-center px-6">
        <div className="max-w-3xl text-center">
          <span className="inline-block px-4 py-2 bg-green-100 text-green-700 rounded-full font-medium mb-6">
            AI Customer Support
          </span>

          <h1 className="text-5xl font-extrabold text-gray-900 leading-tight">
            Welcome to <span className="text-green-600">inDrive Assistant</span>
          </h1>

          <p className="mt-6 text-lg text-gray-600 leading-8">
            Get quick answers about rides, deliveries, driver support, payments,
            promotions, and account-related questions. Our AI assistant is
            available 24/7 to help you.
          </p>

          <div className="mt-10 flex flex-wrap justify-center gap-4">
            {quickActions.map((item, index) => (
              <button
                key={index}
                onClick={() => handleQuickOption(item.question)}
                className="bg-white shadow-md rounded-xl px-8 py-5 hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
              >
                {item.title}
              </button>
            ))}
          </div>

          <p className="mt-10 text-gray-500">
            Click the green chat button in the bottom-right corner to start
            chatting.
          </p>
        </div>
      </div>
      {/* Floating Button */}

      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="
fixed
bottom-6
right-6
w-16
h-16
rounded-full
bg-gradient-to-r
from-[#22C55E]
to-[#16A34A]
text-white
shadow-[0_15px_40px_rgba(34,197,94,0.45)]
flex
items-center
justify-center
hover:scale-110
active:scale-95
transition-all
duration-300
z-50
"
        >
          <BsChatDotsFill size={28} />
        </button>
      )}

      {/* Chat Window */}

      {isOpen && (
        <div
          className="
fixed
bottom-5
right-5
w-[95vw]
sm:w-[420px]
h-[90vh]
sm:h-[720px]
bg-white
rounded-[28px]
shadow-[0_25px_60px_rgba(0,0,0,0.25)]
overflow-hidden
flex
flex-col
z-50
border
border-gray-200
"
        >
          {/* Header */}

          <div className="bg-gradient-to-r from-[#22C55E] to-[#16A34A] text-white py-5 px-6 shadow-lg flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-bold">inDrive Assistant</h2>

              <p className="text-sm text-green-100">Online</p>
            </div>

            <button
              onClick={() => setIsOpen(false)}
              className="p-2 rounded-full hover:bg-white/20 transition"
            >
              <IoClose size={24} />
            </button>
          </div>
          {/* Messages */}

          <div
            className="
flex-1
overflow-y-auto
bg-[#F5F7FA]
px-5
py-6
space-y-5
scroll-smooth
"
          >
            {messages.length === 0 && (
              <div className="h-full flex items-center justify-center">
                <div className="text-center animate-pulse">
                  <div className="text-7xl mb-5">🚗</div>

                  <h2 className="text-3xl font-bold text-gray-800">Welcome!</h2>

                  <p className="text-gray-500 mt-3 text-lg">Ask me anything.</p>
                </div>
              </div>
            )}

            {messages.map((msg, index) => (
              <div
                key={index}
                className={`flex ${
                  msg.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[80%] px-4 py-3 rounded-2xl whitespace-pre-wrap text-sm shadow
                  ${
                    msg.role === "user"
                      ? "bg-gradient-to-r from-[#22C55E] to-[#16A34A] text-white rounded-br-md shadow-lg"
                      : "bg-white text-gray-700 rounded-bl-md shadow-md border border-gray-200"
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="bg-white rounded-2xl rounded-bl-md shadow-md border border-gray-200 px-5 py-3">
                  {" "}
                  <div className="flex gap-2">
                    <span className="w-2 h-2 rounded-full bg-gray-400 animate-bounce"></span>
                    <span className="w-2 h-2 rounded-full bg-gray-400 animate-bounce delay-150"></span>
                    <span className="w-2 h-2 rounded-full bg-gray-400 animate-bounce delay-300"></span>
                  </div>
                </div>
              </div>
            )}

            <div ref={bottomRef}></div>
          </div>

          {/* Input */}

          <form
            onSubmit={handleSubmit}
            className="
bg-white
border-t
border-gray-200
px-5
py-4
"
          >
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Type your message..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="
flex-1
bg-gray-100
rounded-full
px-5
py-3
text-gray-700
placeholder:text-gray-400
outline-none
border
border-transparent
focus:border-[#22C55E]
focus:ring-4
focus:ring-green-200
transition
"
              />

              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="
w-12
h-12
rounded-full
bg-gradient-to-r
from-[#22C55E]
to-[#16A34A]
text-white
flex
items-center
justify-center
shadow-lg
hover:scale-110
hover:shadow-xl
active:scale-95
transition-all
duration-300
disabled:opacity-50
"
              >
                <IoSend size={22} />
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}

export default App;
