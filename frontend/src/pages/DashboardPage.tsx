import React, { useState } from 'react';
import { Box } from '@mui/material';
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
  const { getChatEnabledModels } = useModelStore();
  const [messages, setMessages] = useState<ChatMessageWithStatus[]>([]);

  const handleSendPrompt = async (prompt: string) => {
    const timestamp = new Date().toISOString();
    const chatEnabledModels = getChatEnabledModels();
    
    if (chatEnabledModels.length === 0) {
      // Show a message or alert that no models are chat enabled
      return;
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
        // Removed sessionId from API call, replace with a placeholder or adjust as needed
        const res = await axios.post(`/api/chatsessions/mock-session-id/messages`, {
          content: prompt,
          model_ids: [model.id],
        });
        setMessages((prev) => {
          const idx = prev.findIndex(
            (msg) => msg.modelId === model.id && msg.status === 'loading' && msg.content === 'Loading...'
          );
          if (idx === -1) return prev;
          const updated = [...prev];
          updated[idx] = {
            ...updated[idx],
            content: res.data[0]?.content || 'No response',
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
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden' }}>
        <ChatInterface messages={messages} />
        <Box sx={{ position: 'sticky', bottom: 0, left: 0, right: 0, zIndex: 2, bgcolor: 'transparent' }}>
          <ChatInput onSend={handleSendPrompt} />
        </Box>
      </Box>
    </Layout>
  );
};
