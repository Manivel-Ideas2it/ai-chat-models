import React, { useState, useEffect } from 'react';
import { Box, Typography } from '@mui/material';
  import { ChatInterface } from '../components/ChatInterface';
import type { ChatMessage } from '../components/ChatInterface';
import { ChatInput } from '../components/ChatInput';
import { useModelStore } from '../stores/modelStore';
import { Layout } from '../components/Layout';
import axios from 'axios';

function uuid() {
  return Math.random().toString(36).substring(2, 10) + Date.now().toString(36);
}

type MessageStatus = 'loading' | 'success' | 'error';

interface ChatMessageWithStatus extends ChatMessage {
  status: MessageStatus;
}

export const DashboardPage: React.FC = () => {
  const { getChatEnabledModels, loadChatHistory, getChatHistory, loadModels } = useModelStore();
  const [messages, setMessages] = useState<ChatMessageWithStatus[]>([]);
  const [historyLoaded, setHistoryLoaded] = useState(false);
  
  // Combine current messages with chat history
  const getCombinedMessages = React.useMemo(() => {
    const chatEnabledModels = getChatEnabledModels();
    const historyMessages: ChatMessageWithStatus[] = [];
    
    chatEnabledModels.forEach(model => {
      const modelHistory = getChatHistory(model.id);
      modelHistory.forEach((historyItem: any) => {
        // Add user message
        historyMessages.push({
          id: `history-${historyItem.id}-user`,
          content: historyItem.user_message,
          modelId: model.id,
          timestamp: historyItem.timestamp,
          status: 'success',
          sender: 'user'
        });
        
        // Add AI response
        historyMessages.push({
          id: `history-${historyItem.id}-ai`,
          content: historyItem.ai_response,
          modelId: model.id,
          timestamp: historyItem.timestamp,
          status: 'success',
          sender: 'model'
        });
      });
    });
    
    // Combine history with current messages and sort by timestamp
    const allMessages = [...historyMessages, ...messages];
    const sortedMessages = allMessages.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
    
    return sortedMessages;
  }, [getChatEnabledModels, getChatHistory, messages, historyLoaded]);

  // Load models and chat history on component mount
  useEffect(() => {
    const initializeData = async () => {
      await loadModels();
      const chatEnabledModels = getChatEnabledModels();
      
      // Load chat history for enabled models
      for (const model of chatEnabledModels) {
        try {
          await loadChatHistory(model.id);
        } catch (error) {
          console.error(`Failed to load chat history for model ${model.id}:`, error);
        }
      }
      
      // Mark history as loaded to trigger re-render
      setHistoryLoaded(true);
    };
    
    initializeData();
  }, []); // Empty dependency array - only run once on mount

  const handleSendPrompt = async (prompt: string) => {
    const timestamp = new Date().toISOString();
    const chatEnabledModels = getChatEnabledModels();
    
    if (chatEnabledModels.length === 0) {
      // Show a message or alert that no models are chat enabled
      return;
    }

    // Load chat history for enabled models if not already loaded
    for (const model of chatEnabledModels) {
      try {
        await loadChatHistory(model.id);
      } catch (error) {
        console.error(`Failed to load chat history for model ${model.id}:`, error);
      }
    }

    // Add user message and loading model message for each chat enabled model
    setMessages((prev) => [
      ...prev,
      ...chatEnabledModels.flatMap((model) => [
        {
          id: uuid(),
          sender: 'user' as const,
          content: prompt,
          timestamp,
          modelId: model.id,
          status: 'success' as const,
        },
        {
          id: uuid(),
          sender: 'model' as const,
          content: 'Loading...',
          timestamp,
          modelId: model.id,
          status: 'loading' as const,
        },
      ]),
    ]);

    // For each model, send prompt to backend and update message
    chatEnabledModels.forEach(async (model) => {
      try {
        const res = await axios.post(`/api/chat/${model.id}`, {
          message: prompt,
        });
        
        setMessages((prev) => {
          const idx = prev.findIndex(
            (msg) => msg.modelId === model.id && msg.status === 'loading' && msg.content === 'Loading...'
          );
          if (idx === -1) return prev;
          const updated = [...prev];
          updated[idx] = {
            ...updated[idx],
            content: res.data.content || 'No response',
            status: 'success',
            timestamp: new Date().toISOString(),
          };
          return updated;
        });
      } catch (err: any) {
        setMessages((prev) => {
          const idx = prev.findIndex(
            (msg) => msg.modelId === model.id && msg.status === 'loading' && msg.content === 'Loading...'
          );
          if (idx === -1) return prev;
          const updated = [...prev];
          updated[idx] = {
            ...updated[idx],
            content: 'Error: Failed to get response',
            status: 'error',
            timestamp: new Date().toISOString(),
          };
          return updated;
        });
      }
    });
  };

  return (
    <Layout>
      <Box sx={{ 
        flex: 1, 
        display: 'flex', 
        flexDirection: 'column', 
        overflow: 'hidden'
      }}>
        {/* Chat Interface - takes remaining space */}
        <Box sx={{ 
          flex: 1, 
          minHeight: 0, // Important: allows flex item to shrink below content size
          overflow: 'hidden'
        }}>
          {historyLoaded ? (
            <ChatInterface messages={getCombinedMessages} />
          ) : (
            <Box sx={{ 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'center',
              flex: 1,
              color: 'rgba(255,255,255,0.6)'
            }}>
              <Typography>Loading chat history...</Typography>
            </Box>
          )}
        </Box>
        
        {/* Chat Input - fixed at bottom */}
        <Box sx={{ 
          flexShrink: 0, // Prevents shrinking
          bgcolor: 'rgba(0,0,0,0.8)',
          borderTop: '1px solid rgba(255,255,255,0.1)',
          backdropFilter: 'blur(10px)'
        }}>
          <ChatInput onSend={handleSendPrompt} />
        </Box>
      </Box>
    </Layout>
  );
};
