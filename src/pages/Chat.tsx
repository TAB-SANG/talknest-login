
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useApi } from '@/contexts/ApiContext';
import { useNavigate } from 'react-router-dom';
import ChatHeader from '@/components/chat/ChatHeader';
import ConversationList from '@/components/chat/ConversationList';
import ChatContent from '@/components/chat/ChatContent';

const Chat = () => {
  const { isAuthenticated } = useAuth();
  const { 
    currentConversation,
    conversations,
    createNewConversation
  } = useApi();
  const navigate = useNavigate();
  
  // Redirect if not authenticated
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  // Create new conversation if none exists
  useEffect(() => {
    if (isAuthenticated && conversations.length === 0) {
      createNewConversation();
    }
  }, [isAuthenticated, conversations.length, createNewConversation]);

  return (
    <div className="flex h-screen flex-col">
      <ChatHeader />
      
      <div className="flex flex-1 overflow-hidden">
        <ConversationList />
        <ChatContent conversation={currentConversation} />
      </div>
    </div>
  );
};

export default Chat;
