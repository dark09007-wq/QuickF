import { useState, useEffect, useRef } from "react";
import { X, Send, MessageCircle, Trash2, History } from "lucide-react";
import { Freelancer } from "../contexts/FreelancerContext";
import { useAuth } from "../contexts/AuthContext";

interface InquiryMessage {
  id: number;
  freelancerEmail: string;
  senderEmail: string;
  senderName: string;
  senderType: "client" | "freelancer";
  message: string;
  timestamp: string;
}

interface InquiryChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  freelancer: Freelancer;
}

export function InquiryChatModal({ isOpen, onClose, freelancer }: InquiryChatModalProps) {
  const { user } = useAuth();
  const [messages, setMessages] = useState<InquiryMessage[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Create a unique chat key based on user email and freelancer
  const chatKey = user ? `inquiry-${user.email}-${freelancer.email || freelancer.id}` : null;

  // Load messages from localStorage when modal opens
  useEffect(() => {
    if (isOpen && chatKey) {
      const savedMessages = localStorage.getItem(chatKey);
      if (savedMessages) {
        try {
          const parsedMessages = JSON.parse(savedMessages);
          setMessages(parsedMessages);
        } catch (error) {
          console.error("Error loading chat messages:", error);
          setMessages([]);
        }
      } else {
        setMessages([]);
      }
    }
  }, [isOpen, chatKey]);

  // Save messages to localStorage whenever they change
  useEffect(() => {
    if (chatKey && messages.length > 0) {
      try {
        localStorage.setItem(chatKey, JSON.stringify(messages));
      } catch (error) {
        console.error("Error saving chat messages:", error);
      }
    }
  }, [messages, chatKey]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !user) return;

    const message: InquiryMessage = {
      id: Date.now(),
      freelancerEmail: freelancer.email || freelancer.id,
      senderEmail: user.email,
      senderName: user.name,
      senderType: "client",
      message: newMessage.trim(),
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, message]);
    setNewMessage("");
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage(e as any);
    }
  };

  const handleClearMessages = () => {
    setMessages([]);
    setShowClearConfirm(false);
    if (chatKey) {
      localStorage.removeItem(chatKey);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl w-full max-w-2xl h-[600px] flex flex-col shadow-xl">
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-600 to-purple-700 text-white px-6 py-4 rounded-t-xl">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center text-white font-bold">
                {freelancer.avatar}
              </div>
              <div>
                <h3 className="text-lg font-bold">Chat with {freelancer.name}</h3>
                <p className="text-sm text-indigo-100">{freelancer.title}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {messages.length > 0 && (
                <button
                  onClick={() => setShowClearConfirm(true)}
                  className="text-white hover:bg-white/20 p-2 rounded-lg transition-colors"
                  title="Clear chat history"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              )}
              <button
                onClick={onClose}
                className="text-white hover:bg-white/20 p-2 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
          {messages.length > 0 && (
            <div className="flex items-center gap-2 text-xs text-indigo-100 bg-white/10 px-3 py-1.5 rounded-full w-fit">
              <History className="w-3.5 h-3.5" />
              <span>{messages.length} {messages.length === 1 ? 'message' : 'messages'} • Previous conversation loaded</span>
            </div>
          )}
        </div>

        {/* Clear Confirmation Dialog */}
        {showClearConfirm && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-10 rounded-xl">
            <div className="bg-white rounded-lg p-6 max-w-sm mx-4">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                  <Trash2 className="w-6 h-6 text-red-600" />
                </div>
                <div>
                  <h4 className="text-lg font-bold text-gray-900">Clear Chat History?</h4>
                  <p className="text-sm text-gray-600">This action cannot be undone.</p>
                </div>
              </div>
              <p className="text-gray-700 mb-6">
                Are you sure you want to delete all {messages.length} messages in this conversation?
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowClearConfirm(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleClearMessages}
                  className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 transition-colors"
                >
                  Clear All
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-gray-50">
          {messages.length === 0 ? (
            <div className="text-center py-12">
              <MessageCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Start a conversation</h3>
              <p className="text-gray-600">
                Send a message to inquire about {freelancer.name}'s services
              </p>
            </div>
          ) : (
            messages.map((msg) => {
              const isCurrentUser = msg.senderEmail === user?.email;
              
              return (
                <div
                  key={msg.id}
                  className={`flex ${isCurrentUser ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[70%] rounded-lg px-4 py-3 ${
                      isCurrentUser
                        ? "bg-indigo-600 text-white"
                        : "bg-white text-gray-900 border border-gray-200"
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-semibold opacity-90">
                        {isCurrentUser ? "You" : msg.senderName}
                      </span>
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full ${
                          isCurrentUser
                            ? "bg-indigo-500 text-white"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {msg.senderType === "client" ? "Client" : "Freelancer"}
                      </span>
                    </div>
                    <p className="text-sm whitespace-pre-wrap break-words">{msg.message}</p>
                    <p
                      className={`text-xs mt-1 ${
                        isCurrentUser ? "text-indigo-200" : "text-gray-500"
                      }`}
                    >
                      {new Date(msg.timestamp).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Message Input */}
        <form onSubmit={handleSendMessage} className="p-4 bg-white border-t border-gray-200">
          <div className="flex gap-2">
            <textarea
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type your message... (Press Enter to send, Shift+Enter for new line)"
              className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
              rows={1}
            />
            <button
              type="submit"
              disabled={!newMessage.trim()}
              className={`px-6 py-3 rounded-lg font-semibold transition-colors flex items-center gap-2 ${
                newMessage.trim()
                  ? "bg-indigo-600 text-white hover:bg-indigo-700"
                  : "bg-gray-300 text-gray-500 cursor-not-allowed"
              }`}
            >
              <Send className="w-5 h-5" />
              Send
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}