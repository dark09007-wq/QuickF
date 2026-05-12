import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from "react";

export interface ChatMessage {
  id: number;
  bookingId: number;
  senderEmail: string;
  senderName: string;
  senderType: "client" | "freelancer";
  message: string;
  timestamp: string;
}

interface ChatContextType {
  messages: ChatMessage[];
  addMessage: (message: Omit<ChatMessage, "id" | "timestamp">) => void;
  getBookingMessages: (bookingId: number) => ChatMessage[];
  getUnreadCount: (bookingId: number, userEmail: string) => number;
  markAsRead: (bookingId: number, userEmail: string) => void;
  importInquiryMessages: (bookingId: number, clientEmail: string, freelancerEmail: string) => void;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export function ChatProvider({ children }: { children: ReactNode }) {
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const saved = localStorage.getItem("chatMessages");
    return saved ? JSON.parse(saved) : [];
  });

  const [readMessages, setReadMessages] = useState<Record<string, number[]>>(() => {
    const saved = localStorage.getItem("readMessages");
    return saved ? JSON.parse(saved) : {};
  });

  useEffect(() => {
    localStorage.setItem("chatMessages", JSON.stringify(messages));
  }, [messages]);

  useEffect(() => {
    localStorage.setItem("readMessages", JSON.stringify(readMessages));
  }, [readMessages]);

  const addMessage = useCallback((message: Omit<ChatMessage, "id" | "timestamp">) => {
    const newMessage: ChatMessage = {
      ...message,
      id: Date.now(),
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, newMessage]);
  }, []);

  const getBookingMessages = useCallback((bookingId: number) => {
    return messages
      .filter((msg) => msg.bookingId === bookingId)
      .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
  }, [messages]);

  const getUnreadCount = useCallback((bookingId: number, userEmail: string) => {
    const bookingMessages = messages
      .filter((msg) => msg.bookingId === bookingId)
      .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
    const readMessageIds = readMessages[`${bookingId}-${userEmail}`] || [];
    
    return bookingMessages.filter(
      (msg) => msg.senderEmail !== userEmail && !readMessageIds.includes(msg.id)
    ).length;
  }, [messages, readMessages]);

  const markAsRead = useCallback((bookingId: number, userEmail: string) => {
    const bookingMessages = messages
      .filter((msg) => msg.bookingId === bookingId)
      .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
    const messageIds = bookingMessages.map((msg) => msg.id);
    const key = `${bookingId}-${userEmail}`;
    
    setReadMessages((prev) => ({
      ...prev,
      [key]: messageIds,
    }));
  }, [messages]);

  const importInquiryMessages = useCallback((bookingId: number, clientEmail: string, freelancerEmail: string) => {
    // Check if messages already exist for this booking
    const existingMessages = messages
      .filter((msg) => msg.bookingId === bookingId)
      .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
    if (existingMessages.length > 0) {
      return; // Don't import if booking already has messages
    }

    // Try to find inquiry messages from localStorage
    const inquiryKey = `inquiry-${clientEmail}-${freelancerEmail}`;
    const savedInquiry = localStorage.getItem(inquiryKey);
    
    if (savedInquiry) {
      try {
        const inquiryMessages = JSON.parse(savedInquiry);
        
        // Convert inquiry messages to booking messages
        const convertedMessages: ChatMessage[] = inquiryMessages.map((msg: any, index: number) => ({
          id: Date.now() + index,
          bookingId: bookingId,
          senderEmail: msg.senderEmail,
          senderName: msg.senderName,
          senderType: msg.senderType,
          message: msg.message,
          timestamp: msg.timestamp,
        }));
        
        setMessages((prev) => [...prev, ...convertedMessages]);
      } catch (error) {
        console.error("Error importing inquiry messages:", error);
      }
    }
  }, [messages]);

  return (
    <ChatContext.Provider
      value={{
        messages,
        addMessage,
        getBookingMessages,
        getUnreadCount,
        markAsRead,
        importInquiryMessages,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
}

export function useChat() {
  const context = useContext(ChatContext);
  if (!context) {
    // Return safe default values without warning
    return {
      messages: [],
      addMessage: () => {},
      getBookingMessages: () => [],
      getUnreadCount: () => 0,
      markAsRead: () => {},
      importInquiryMessages: () => {}
    };
  }
  return context;
}