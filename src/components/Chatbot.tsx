import { useState, useRef, useEffect } from "react";
import { MessageSquare, X, Send, Shield, Sparkles, ThumbsUp, ThumbsDown, Globe, Play, HelpCircle, Check, AlertTriangle, ShieldCheck } from "lucide-react";
import { ChatMessage, BotResponse } from "../types";

const SUGGESTED_QUESTIONS = [
  { label: "🔐 Password Tips", text: "/password" },
  { label: "🎣 Phishing Alerts", text: "/phishing" },
  { label: "🦠 Malware Defense", text: "/malware" },
  { label: "🌐 Safe Browsing", text: "/privacy" },
  { label: "🌐 Wi-Fi Security", text: "/network" }
];

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [tamilMode, setTamilMode] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [sessionId] = useState(() => "session_" + Math.random().toString(36).substring(2, 10));

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize with a welcome message
  useEffect(() => {
    if (messages.length === 0) {
      setMessages([
        {
          id: "welcome",
          sender: "bot",
          text: "Hello 👋 Welcome to CyberGuard AI. How can I help you stay safe online today?",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          structuredResponse: {
            explanation: "Welcome! I am your dedicated virtual security consultant here to train and defend your digital assets against modern cyber threats.",
            tips: [
              "Try commands like /help, /password, or /phishing.",
              "Enable Multi-Factor Authentication (MFA) across your critical profiles.",
              "Ask me anything about passwords, phishing emails, or social media safety."
            ],
            example: "You can ask: 'What are the main signs of a phishing email?'",
            doAndDont: {
              do: ["Ask security questions freely.", "Test your knowledge with our drills."],
              dont: ["Never share actual production passwords with any assistant.", "Never click suspicious URLs."]
            },
            learnMore: "Click suggestions below to explore cybersecurity guidelines instantly.",
            source: "predefined"
          }
        }
      ]);
    }
  }, []);

  useEffect(() => {
    // Scroll to bottom on new messages
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim()) return;

    const userMsg: ChatMessage = {
      id: "user_" + Date.now(),
      sender: "user",
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: textToSend,
          sessionId: sessionId,
          tamilMode: tamilMode
        })
      });

      if (!response.ok) throw new Error("API call error");
      const data = await response.json();

      if (data.status === "success") {
        const botMsg: ChatMessage = {
          id: data.chatId,
          sender: "bot",
          text: data.response.explanation,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          structuredResponse: data.response
        };
        setMessages(prev => [...prev, botMsg]);
      } else {
        throw new Error();
      }
    } catch (err) {
      // Fallback
      const botMsg: ChatMessage = {
        id: "error_" + Date.now(),
        sender: "bot",
        text: "I experienced a minor neural connection issue. Please double check that the backend server is running correctly on port 3000.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, botMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  const submitFeedback = async (chatId: string, feedback: "helpful" | "not_helpful") => {
    try {
      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chatId, feedback })
      });

      if (response.ok) {
        setMessages(prev =>
          prev.map(msg =>
            msg.id === chatId ? { ...msg, feedback } : msg
          )
        );
      }
    } catch (err) {
      console.error("Error submitting feedback:", err);
    }
  };

  return (
    <>
      {/* Floating Launcher Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 p-4 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-black font-semibold rounded-full shadow-2xl hover:shadow-cyan-500/20 shadow-cyan-500/10 hover:scale-105 active:scale-95 transition-all z-50 flex items-center justify-center gap-2 cursor-pointer group"
        id="floating-chatbot-trigger"
      >
        <MessageSquare className="w-6 h-6 shrink-0 group-hover:rotate-12 transition-transform" />
        <span className="max-w-0 overflow-hidden group-hover:max-w-[120px] transition-all duration-300 font-display text-xs uppercase tracking-wider font-bold whitespace-nowrap">
          CyberGuard AI
        </span>
      </button>

      {/* Main Chatbot Window */}
      {isOpen && (
        <div
          className="fixed bottom-24 right-6 w-[92vw] sm:w-[460px] h-[78vh] sm:h-[620px] bg-cyber-card border border-slate-850 rounded-2xl shadow-2xl flex flex-col overflow-hidden z-50 animate-fade-in"
          id="chatbot-window"
        >
          {/* Cyber Header */}
          <div className="bg-slate-900 border-b border-slate-850 p-4 flex items-center justify-between" id="chat-header">
            <div className="flex items-center gap-2.5">
              <div className="relative">
                <div className="w-9 h-9 rounded-xl bg-cyan-950/80 border border-cyan-800/60 flex items-center justify-center text-cyber-blue">
                  <Shield className="w-5 h-5 animate-pulse" />
                </div>
                <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-cyber-green rounded-full border border-cyber-card animate-ping" />
                <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-cyber-green rounded-full border border-cyber-card" />
              </div>
              <div>
                <h3 className="font-display font-bold text-sm text-white tracking-wide flex items-center gap-1.5">
                  <span>CyberGuard AI</span>
                  <span className="text-[9px] font-mono font-bold bg-cyan-500/10 text-cyan-400 px-1 py-0.5 rounded border border-cyan-500/20">AGENT v1.4</span>
                </h3>
                <p className="text-[10px] text-slate-400 font-mono flex items-center gap-1">
                  <span>Generative Sandbox Shield</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2" id="chat-header-actions">
              {/* Language toggle selector */}
              <button
                onClick={() => setTamilMode(!tamilMode)}
                className={`px-2 py-1 rounded border text-[10px] font-mono flex items-center gap-1 transition-all cursor-pointer ${
                  tamilMode
                    ? "bg-cyan-950/40 text-cyber-blue border-cyber-blue/30"
                    : "bg-slate-950/80 text-slate-400 border-slate-800 hover:text-slate-200"
                }`}
                title={tamilMode ? "Switch to English Mode" : "தமிழ் மொழியை தேர்வு செய் (Tamil Mode)"}
              >
                <Globe className="w-3 h-3" />
                <span>{tamilMode ? "தமிழ்" : "English"}</span>
              </button>

              <button
                onClick={() => setIsOpen(false)}
                className="p-1 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Message Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-950/40" id="chat-messages-container">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col max-w-[85%] ${msg.sender === "user" ? "ml-auto items-end" : "mr-auto items-start"}`}
              >
                {/* User Message */}
                {msg.sender === "user" ? (
                  <div className="bg-gradient-to-r from-cyan-500 to-blue-600 text-black px-4 py-2.5 rounded-2xl rounded-tr-none text-sm font-medium leading-relaxed font-sans shadow-lg shadow-cyan-500/5">
                    {msg.text}
                  </div>
                ) : (
                  /* Bot Message with structured formatting */
                  <div className="space-y-2.5 w-full">
                    <div className="bg-slate-900 border border-slate-850 p-4 rounded-2xl rounded-tl-none space-y-3.5 shadow-md">
                      {/* Short Explanation */}
                      <p className="text-sm text-slate-100 font-sans leading-relaxed">
                        {msg.text}
                      </p>

                      {/* Expanded Structured Response sections */}
                      {msg.structuredResponse && (
                        <div className="space-y-3.5 pt-3.5 border-t border-slate-800/80 text-xs" id="bot-structured-body">
                          {/* 1. Practical Tips */}
                          {msg.structuredResponse.tips && msg.structuredResponse.tips.length > 0 && (
                            <div className="space-y-1.5" id="bot-section-tips">
                              <span className="font-mono text-[10px] uppercase tracking-wider text-cyan-400 font-bold block">💡 Practical Security Tips</span>
                              <ul className="space-y-1 text-slate-300">
                                {msg.structuredResponse.tips.map((tip, i) => (
                                  <li key={i} className="flex items-start gap-1.5 leading-relaxed">
                                    <span className="text-cyan-400 select-none font-bold shrink-0">•</span>
                                    <span>{tip}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {/* 2. Real-world Example */}
                          {msg.structuredResponse.example && (
                            <div className="bg-slate-950/60 p-2.5 border border-slate-900 rounded-lg text-slate-300 leading-relaxed italic" id="bot-section-example">
                              <span className="font-mono text-[9px] uppercase tracking-wider text-purple-400 font-bold not-italic block mb-0.5">🔍 Threat Vector Example</span>
                              "{msg.structuredResponse.example}"
                            </div>
                          )}

                          {/* 3. Do & Don'ts */}
                          {msg.structuredResponse.doAndDont && (
                            <div className="grid grid-cols-2 gap-2" id="bot-section-dodont">
                              {/* DOs */}
                              <div className="bg-emerald-950/10 border border-emerald-900/30 p-2 rounded-lg space-y-1">
                                <span className="font-mono text-[9px] uppercase tracking-wider text-emerald-400 font-bold flex items-center gap-1">
                                  <Check className="w-3 h-3" />
                                  <span>DO</span>
                                </span>
                                <ul className="space-y-1 text-slate-300 text-[11px] leading-relaxed">
                                  {msg.structuredResponse.doAndDont.do.map((item, i) => (
                                    <li key={i}>• {item}</li>
                                  ))}
                                </ul>
                              </div>
                              {/* DONTs */}
                              <div className="bg-rose-950/10 border border-rose-900/30 p-2 rounded-lg space-y-1">
                                <span className="font-mono text-[9px] uppercase tracking-wider text-rose-400 font-bold flex items-center gap-1">
                                  <X className="w-3 h-3" />
                                  <span>AVOID</span>
                                </span>
                                <ul className="space-y-1 text-slate-300 text-[11px] leading-relaxed">
                                  {msg.structuredResponse.doAndDont.dont.map((item, i) => (
                                    <li key={i}>• {item}</li>
                                  ))}
                                </ul>
                              </div>
                            </div>
                          )}

                          {/* 4. Learn More Link */}
                          {msg.structuredResponse.learnMore && (
                            <div className="text-[11px] text-slate-400 pt-1 flex items-center gap-1 border-t border-slate-800/40" id="bot-section-learn">
                              <span className="font-bold text-slate-400 font-mono">Reference:</span>
                              <span className="text-cyan-400">{msg.structuredResponse.learnMore}</span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Feedback Rating UI & source tag */}
                    {msg.id && !msg.id.startsWith("welcome") && !msg.id.startsWith("error") && (
                      <div className="flex items-center justify-between w-full px-1" id="chat-feedback-row">
                        <span className="text-[10px] font-mono text-slate-500 uppercase">
                          Source: <strong className="text-cyan-400">{msg.structuredResponse?.source || "AI Engine"}</strong>
                        </span>
                        
                        <div className="flex items-center gap-1.5">
                          {msg.feedback ? (
                            <span className="text-[9px] font-mono text-cyan-400 uppercase tracking-wider flex items-center gap-1">
                              <ShieldCheck className="w-3.5 h-3.5" />
                              <span>Feedback Registered</span>
                            </span>
                          ) : (
                            <>
                              <span className="text-[10px] font-mono text-slate-500">Is this helpful?</span>
                              <button
                                onClick={() => submitFeedback(msg.id, "helpful")}
                                className="p-1 hover:bg-slate-800 hover:text-emerald-400 text-slate-400 rounded transition-all cursor-pointer"
                                title="Helpful"
                              >
                                <ThumbsUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => submitFeedback(msg.id, "not_helpful")}
                                className="p-1 hover:bg-slate-800 hover:text-rose-400 text-slate-400 rounded transition-all cursor-pointer"
                                title="Not Helpful"
                              >
                                <ThumbsDown className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}
                <span className="text-[9px] font-mono text-slate-500 mt-1 uppercase select-none">{msg.timestamp}</span>
              </div>
            ))}

            {/* Simulated Typing Indicator */}
            {isTyping && (
              <div className="flex flex-col max-w-[85%] mr-auto items-start animate-pulse">
                <div className="bg-slate-900 border border-slate-850 p-3.5 rounded-2xl rounded-tl-none flex items-center gap-2">
                  <span className="text-xs text-slate-400 font-mono">CyberGuard is parsing security threat models</span>
                  <span className="flex gap-1">
                    <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce delay-100" />
                    <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce delay-200" />
                    <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce delay-300" />
                  </span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Command Suggestions footer */}
          {messages.length > 0 && (
            <div className="px-3 py-2 bg-slate-900 border-t border-slate-850/80 flex gap-2 overflow-x-auto scrollbar-none" id="suggestions-row">
              {SUGGESTED_QUESTIONS.map((s, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(s.text)}
                  className="px-2.5 py-1 bg-slate-950 hover:bg-cyan-950/20 border border-slate-800 hover:border-cyan-500/30 text-[11px] font-medium text-slate-300 hover:text-cyber-blue rounded-lg transition-all shrink-0 cursor-pointer"
                >
                  {s.label}
                </button>
              ))}
            </div>
          )}

          {/* Chat Input panel */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend(input);
            }}
            className="p-3 bg-slate-900 border-t border-slate-850 flex gap-2 items-center"
            id="chat-input-form"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={tamilMode ? "மின்னஞ்சல் பாதுகாப்பு பற்றி கேள்..." : "Type command (/password) or query..."}
              className="flex-1 bg-slate-950 border border-slate-800 focus:border-cyan-500 text-sm rounded-xl px-3.5 py-2.5 text-white focus:outline-none transition-all focus:ring-1 focus:ring-cyan-500/10"
              id="chat-text-input"
            />
            <button
              type="submit"
              disabled={!input.trim()}
              className="p-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-black font-bold rounded-xl transition-all shadow shadow-cyan-500/10 disabled:opacity-40 disabled:from-slate-800 disabled:to-slate-800 disabled:text-slate-500 cursor-pointer"
              id="chat-submit-btn"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
