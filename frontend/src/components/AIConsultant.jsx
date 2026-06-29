import React, { useState, useEffect, useRef } from "react";
import { sendChatMessage } from "../services/api";
import { MessageSquare, X, Send, Sparkles, AlertCircle, BookOpen, Loader2 } from "lucide-react";

export default function AIConsultant() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      sender: "ai",
      text: "Xin chào! Tôi là Trợ lý AI học tập. Tôi chỉ hỗ trợ giải đáp các thắc mắc về học Tiếng Anh, các khóa học trên hệ thống, bài kiểm tra đầu vào (Entry Test) và cơ chế điểm thưởng Gamification. Bạn cần tôi hỗ trợ gì?",
      courses: []
    }
  ]);
  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const quickPrompts = [
    "Học tiếng Anh cấp 1",
    "Luyện thi IELTS",
    "Cách làm bài Entry Test",
    "Tính năng Streak là gì?"
  ];

  // Auto scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const handleSend = async (textToSend) => {
    const trimmedText = textToSend.trim();
    if (!trimmedText) return;

    // Add user message
    const userMsg = { sender: "user", text: trimmedText, courses: [] };
    setMessages((prev) => [...prev, userMsg]);
    setInputText("");
    setLoading(true);

    try {
      const res = await sendChatMessage(trimmedText);
      if (res.success) {
        const aiMsg = {
          sender: "ai",
          text: res.data.text,
          courses: res.data.courses || []
        };
        setMessages((prev) => [...prev, aiMsg]);
      }
    } catch (err) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        {
          sender: "ai",
          text: "Đã xảy ra lỗi khi kết nối với máy chủ AI. Vui lòng kiểm tra và thử lại sau.",
          courses: []
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 font-sans">
      
      {/* Floating Chat Trigger Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="w-14 h-14 rounded-full bg-gradient-to-tr from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white shadow-xl shadow-emerald-200 hover:shadow-2xl flex items-center justify-center transition-all duration-300 transform hover:scale-105 active:scale-95 group"
        >
          <MessageSquare className="w-6 h-6 group-hover:rotate-6 transition-transform" />
          {/* Notification ping */}
          <span className="absolute top-0 right-0 flex h-3.5 w-3.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-emerald-500"></span>
          </span>
        </button>
      )}

      {/* Chat Window Panel */}
      {isOpen && (
        <div className="w-[360px] sm:w-[400px] h-[550px] bg-white border border-slate-200 shadow-2xl rounded-3xl overflow-hidden flex flex-col animate-fadeIn glass">
          
          {/* Header */}
          <div className="p-4 bg-gradient-to-r from-emerald-600 to-teal-700 text-white flex items-center justify-between shadow-md">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-white/10">
                <Sparkles className="w-5 h-5 text-yellow-350 animate-pulse" />
              </div>
              <div>
                <h4 className="font-bold text-sm tracking-wide">Trợ Lý Học Tập AI</h4>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  <span className="text-[10px] text-emerald-100 font-semibold uppercase">Online (Trong Phạm Vi Dự Án)</span>
                </div>
              </div>
            </div>
            
            <button
              onClick={() => setIsOpen(false)}
              className="p-1.5 rounded-lg hover:bg-white/10 text-white/80 hover:text-white transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50">
            {messages.map((msg, index) => {
              const isAI = msg.sender === "ai";
              return (
                <div key={index} className={`flex ${isAI ? "justify-start" : "justify-end"} items-start gap-2.5`}>
                  {isAI && (
                    <div className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center text-xs font-bold shrink-0 shadow-sm mt-0.5">
                      AI
                    </div>
                  )}
                  <div className="max-w-[80%] space-y-3">
                    {/* Message Bubble */}
                    <div
                      className={`p-3.5 rounded-2xl text-sm leading-relaxed ${
                        isAI
                          ? "bg-white text-slate-800 border border-slate-200/80 shadow-sm"
                          : "bg-emerald-600 text-white shadow-md shadow-emerald-100"
                      }`}
                    >
                      {msg.text}
                    </div>

                    {/* Course Suggestions */}
                    {isAI && msg.courses && msg.courses.length > 0 && (
                      <div className="space-y-2 mt-2">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                          Khóa học đề xuất:
                        </span>
                        <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                          {msg.courses.map((course) => (
                            <div
                              key={course.id}
                              className="p-3 bg-white rounded-xl border border-slate-200 shadow-sm hover:border-emerald-450 transition flex items-center gap-2.5"
                            >
                              <img
                                src={course.thumb}
                                alt={course.title}
                                className="w-10 h-10 rounded-lg object-cover bg-slate-100 shrink-0"
                              />
                              <div className="flex-1 min-w-0">
                                <h5 className="font-bold text-xs text-slate-800 truncate">{course.title}</h5>
                                <span className="text-[9px] bg-slate-100 px-1.5 py-0.5 rounded text-slate-550 font-semibold inline-block mt-0.5">
                                  {course.level}
                                </span>
                              </div>
                              <button className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white transition shrink-0">
                                <BookOpen className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {/* Loading Indicator */}
            {loading && (
              <div className="flex justify-start items-start gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center text-xs font-bold shrink-0 shadow-sm mt-0.5">
                  AI
                </div>
                <div className="p-3.5 rounded-2xl bg-white text-slate-400 border border-slate-200/80 shadow-sm text-sm flex items-center gap-1.5">
                  <Loader2 className="w-4 h-4 text-emerald-600 animate-spin" />
                  <span>AI đang soạn câu trả lời...</span>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Suggestions Panel */}
          {messages.length === 1 && !loading && (
            <div className="px-4 py-2 bg-slate-50 border-t border-slate-100 space-y-2">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Gợi ý câu hỏi:</span>
              <div className="flex flex-wrap gap-1.5">
                {quickPrompts.map((prompt, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSend(prompt)}
                    className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-605 hover:border-emerald-400 hover:bg-emerald-50/30 transition"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input Area */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend(inputText);
            }}
            className="p-3.5 bg-white border-t border-slate-100 flex items-center gap-2"
          >
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Nhập câu hỏi học tập tại đây..."
              disabled={loading}
              className="flex-1 py-2 px-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-emerald-500 disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={loading || !inputText.trim()}
              className="p-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-xl shadow-md transition shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>

        </div>
      )}

    </div>
  );
}
