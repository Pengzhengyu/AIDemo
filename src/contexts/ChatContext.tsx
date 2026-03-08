import React, { createContext, useContext } from 'react';
import type { ReactNode } from 'react';
import { useMockChat } from '../hooks/useMockChat';

type ChatContextType = ReturnType<typeof useMockChat>;

export const ChatContext = createContext<ChatContextType | null>(null);

export const ChatProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const chatState = useMockChat();
  return <ChatContext.Provider value={chatState}>{children}</ChatContext.Provider>;
};

export const useChatContext = () => {
  const context = useContext(ChatContext);
  if (!context) throw new Error('useChatContext must be used within ChatProvider');
  return context;
};
