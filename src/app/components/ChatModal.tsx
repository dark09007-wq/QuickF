import { useState, useEffect, useRef } from "react";
import { X, Send, MessageCircle } from "lucide-react";
import { useChat } from "../contexts/ChatContext";
import type { Booking } from "../contexts/BookingContext";

interface ChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  booking: Booking;
  currentUserEmail: string;
  currentUserName: string;
  currentUserType: "client" | "freelancer";
}

export function ChatModal({
  isOpen,
  onClose,
  booking,
  currentUserEmail,
  currentUserName,
  currentUserType,
}: ChatModalProps) {
  const { addMessage, getBookingMessages, markAsRead, importInquiryMessages } = useChat();
  const [messageText, setMessageText] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const hasImportedRef = useRef(false);
  const chatMessages = getBookingMessages(booking.id);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  // Import inquiry messages when modal first opens
  useEffect(() => {
    if (isOpen && !hasImportedRef.current) {
      importInquiryMessages(booking.id, booking.contactEmail, booking.freelancerEmail);
      hasImportedRef.current = true;
    }
  }, [isOpen, booking.id, booking.contactEmail, booking.freelancerEmail, importInquiryMessages]);

  useEffect(() => {
    if (isOpen) {
      markAsRead(booking.id, currentUserEmail);
      scrollToBottom();
    }
  }, [isOpen, chatMessages.length, booking.id, currentUserEmail, markAsRead]);

  const handleSendMessage = () => {
    if (!messageText.trim()) return;

    addMessage({
      bookingId: booking.id,
      senderEmail: currentUserEmail,
      senderName: currentUserName,
      senderType: currentUserType,
      message: messageText.trim(),
    });

    setMessageText("");
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  if (!isOpen) return null;

  const otherPartyName = currentUserType === "client" ? booking.freelancerName : booking.clientName;

  return (
    <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl h-[600px] flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-indigo-600 to-purple-700 p-6 rounded-t-xl flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 text-white mb-1">
              <MessageCircle className="w-5 h-5" />
              <h2 className="text-xl font-bold">Chat</h2>
            </div>
            <p className="text-sm text-indigo-100">
              Project: <span className="font-semibold">{booking.projectTitle}</span>
            </p>
            <p className="text-sm text-indigo-100">
              With: <span className="font-semibold">{otherPartyName}</span>
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-white hover:bg-white/20 p-2 rounded-lg transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 bg-gray-50 space-y-4">
          {chatMessages.length === 0 ? (
            <div className="text-center text-gray-500 py-12">
              <MessageCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-lg">No messages yet</p>
              <p className="text-sm">Start the conversation!</p>
            </div>
          ) : (
            chatMessages.map((msg) => {
              const isCurrentUser = msg.senderEmail === currentUserEmail;
              return (
                <div
                  key={msg.id}
                  className={`flex ${isCurrentUser ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[70%] rounded-lg p-4 ${
                      isCurrentUser
                        ? "bg-indigo-600 text-white"
                        : "bg-white border border-gray-200 text-gray-900"
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-semibold opacity-80">
                        {isCurrentUser ? "You" : msg.senderName}
                      </span>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${
                        msg.senderType === "client"
                          ? "bg-blue-100 text-blue-800"
                          : "bg-purple-100 text-purple-800"
                      }`}>
                        {msg.senderType === "client" ? "Client" : "Freelancer"}
                      </span>
                    </div>
                    <p className="text-sm whitespace-pre-wrap break-words">{msg.message}</p>
                    <p
                      className={`text-xs mt-2 ${
                        isCurrentUser ? "text-indigo-200" : "text-gray-500"
                      }`}
                    >
                      {new Date(msg.timestamp).toLocaleString("en-US", {
                        month: "short",
                        day: "numeric",
                        hour: "numeric",
                        minute: "2-digit",
                        hour12: true,
                      })}
                    </p>
                  </div>
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-4 bg-white border-t border-gray-200 rounded-b-xl">
          <div className="flex gap-2">
            <textarea
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type your message..."
              className="flex-1 resize-none border border-gray-300 rounded-lg p-3 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
              rows={2}
            />
            <button
              onClick={handleSendMessage}
              disabled={!messageText.trim()}
              className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-indigo-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center gap-2"
            >
              <Send className="w-5 h-5" />
              Send
            </button>
          </div>
          <p className="text-xs text-gray-500 mt-2">Press Enter to send, Shift+Enter for new line</p>
        </div>
      </div>
    </div>
  );
}