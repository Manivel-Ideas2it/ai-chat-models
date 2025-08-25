import React, { useEffect } from 'react';
import { Box, Typography, Switch, Avatar, CircularProgress } from '@mui/material';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import { useModelStore } from '../stores/modelStore';
import axios from 'axios';

export interface ChatMessage {
  id: string;
  sender: 'user' | 'model';
  content: string;
  timestamp: string;
  modelId: string;
}

interface ChatInterfaceProps {
  messages: ChatMessage[];
}

// Model icons mapping
const modelIcons: Record<string, React.ReactNode> = {
  'ChatGPT 5': <SmartToyIcon sx={{ color: '#00ffe7' }} />,
  'Gemini 2.5 Pro': <SmartToyIcon sx={{ color: '#7b61ff' }} />,
  'DeepSeek': <SmartToyIcon sx={{ color: '#1e90ff' }} />,
  'Perplexity Sonar Pro': <SmartToyIcon sx={{ color: '#00bfae' }} />,
  'Claude Sonnet 4': <SmartToyIcon sx={{ color: '#ffb300' }} />,
  'Grok 4': <SmartToyIcon sx={{ color: '#ff5252' }} />,
  'Grok 5': <SmartToyIcon sx={{ color: '#ff6b6b' }} />,
};

const ChatMessageBubble: React.FC<{ message: ChatMessage }> = ({ message }) => (
  <Box
    sx={{
      mb: 1.5,
      alignSelf: message.sender === 'user' ? 'flex-end' : 'flex-start',
      maxWidth: '85%',
      bgcolor: message.sender === 'user' ? 'rgba(0,255,231,0.12)' : 'rgba(255,255,255,0.06)',
      color: '#fff',
      borderRadius: 2,
      px: 2,
      py: 1,
      fontSize: 15,
      boxShadow: message.sender === 'user' ? '0 2px 8px #00ffe7' : undefined,
    }}
  >
    <Typography variant="body2" sx={{ wordBreak: 'break-word' }}>
      {message.content}
    </Typography>
    <Typography variant="caption" color="rgba(255,255,255,0.5)" sx={{ float: 'right', mt: 0.5 }}>
      {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
    </Typography>
  </Box>
);

export const ChatInterface: React.FC<ChatInterfaceProps> = ({ messages }) => {
  const { models, visibleModels, chatEnabledModels, setModels, toggleChatEnabled } = useModelStore();

  // Load models if not already loaded
  useEffect(() => {
    if (models.length === 0) {
      const loadModels = async () => {
        try {
          const res = await axios.get('/api/models');
          setModels(res.data);
        } catch {
          // Fallback to static models if API fails
          const staticModels = [
            { id: '1', name: 'ChatGPT 5', is_enabled: true },
            { id: '2', name: 'Gemini 2.5 Pro', is_enabled: true },
            { id: '3', name: 'DeepSeek', is_enabled: true },
            { id: '4', name: 'Perplexity Sonar Pro', is_enabled: false },
            { id: '5', name: 'Claude Sonnet 4', is_enabled: false },
            { id: '6', name: 'Grok 4', is_enabled: false },
            { id: '7', name: 'Grok 5', is_enabled: false },
          ];
          setModels(staticModels);
        }
      };
      loadModels();
    }
  }, [models.length, setModels]);

  // Get visible models and sort them: chat enabled first, then disabled
  const visibleModelsList = models.filter(model => visibleModels[model.id]);
  const sortedVisibleModels = [...visibleModelsList].sort((a, b) => {
    const aChatEnabled = chatEnabledModels[a.id];
    const bChatEnabled = chatEnabledModels[b.id];
    if (aChatEnabled && !bChatEnabled) return -1;
    if (!aChatEnabled && bChatEnabled) return 1;
    return 0;
  });

  // Show loading state while models are being fetched
  if (models.length === 0) {
    return (
      <Box sx={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        flex: 1,
        color: 'rgba(255,255,255,0.6)',
        fontSize: '1.1rem'
      }}>
        <CircularProgress size={24} sx={{ color: '#00ffe7', mr: 2 }} />
        <Typography color="#fff" sx={{ opacity: 0.6 }}>
          Loading models...
        </Typography>
      </Box>
    );
  }

  if (visibleModelsList.length === 0) {
    return (
      <Box sx={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        flex: 1,
        color: 'rgba(255,255,255,0.6)',
        fontSize: '1.1rem'
      }}>
        Select AI models from the sidebar to start chatting
      </Box>
    );
  }

  return (
    <Box sx={{ 
      width: '100%',
      display: 'flex',
      flexDirection: 'column',
      flex: 1,
      overflow: 'hidden'
    }}>
      {/* Single scrollable container for both header and content */}
      <Box sx={{ 
        display: 'flex', 
        width: 'unset',
        flex: 1,
        overflowX: 'auto',
        overflowY: 'hidden',
        p:1,
        '&::-webkit-scrollbar': {
          height: '8px', // Reduced height for horizontal scrollbar
          width: '8px',
        },
        '&::-webkit-scrollbar-track': {
          background: 'rgba(255,255,255,0.1)',
          borderRadius: '4px',
        },
        '&::-webkit-scrollbar-thumb': {
          background: 'rgba(0, 5, 5, 0.6)',
          borderRadius: '4px',
          '&:hover': {
            background: 'rgba(0, 3, 3, 0.8)',
          },
        },
        // Firefox scrollbar styling
        scrollbarWidth: 'thin',
        scrollbarColor: 'rgba(1, 8, 8, 0.6) rgba(255,255,255,0.1)',
      }}>
        {/* Each column contains both header and content */}
        {sortedVisibleModels.map((model) => {
          const isVisible = visibleModels[model.id];
          const isChatEnabled = chatEnabledModels[model.id];
          const modelMessages = messages.filter((msg) => msg.modelId === model.id);
          
          return (
            <Box
              key={`column-${model.id}-${isChatEnabled}`}
              sx={{
                flex: '1 1 0', // Responsive: each column takes equal space
                minWidth: 400, // Increased minimum width for better readability
                display: 'flex',
                flexDirection: 'column',
                border: '1px solid rgba(255,255,255,0.1)',
                // '&:last-child': {
                //   borderRight: 'none'
                // },
                borderRadius: '12px',
                transition: 'all 0.2s ease-in-out',
              }}
            >
              {/* Model Header */}
              <Box sx={{ 
                borderRadius: '12px 12px 0 0',
                p: 2,
                display: 'flex',
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                opacity: isChatEnabled ? 1 : 0.7,
                bgcolor: isChatEnabled ? 'rgba(0,255,231,0.08)' : 'rgba(24,28,40,0.85)',
                transition: 'all 0.2s ease-in-out',
              }}>
                <Box sx={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: 1, 
                  mb: 1,
                  flexDirection: 'row',
                  textAlign: 'center'
                }}>
                  <Avatar sx={{ 
                    bgcolor: isChatEnabled ? 'rgba(0,255,231,0.15)' : 'rgba(255,255,255,0.08)', 
                    width: 32, 
                    height: 32,
                    transition: 'all 0.2s ease-in-out',
                  }}>
                    {modelIcons[model.name] || <SmartToyIcon />}
                  </Avatar>
                  <Typography 
                    color="#fff" 
                    fontWeight={isChatEnabled ? 600 : 400} 
                    fontSize={13}
                    sx={{ 
                      textAlign: 'center',
                      lineHeight: 1.2,
                      wordBreak: 'break-word',
                      transition: 'all 0.2s ease-in-out',
                    }}
                  >
                    {model.name}
                  </Typography>
                </Box>
                <Switch
                  checked={!!chatEnabledModels[model.id]}
                  onChange={() => toggleChatEnabled(model.id)}
                  size="small"
                  sx={{
                    '& .MuiSwitch-switchBase.Mui-checked': {
                      color: '#00ffe7',
                    },
                    '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                      backgroundColor: '#00ffe7',
                    },
                  }}
                />
              </Box>

              {/* Chat Content */}
              <Box sx={{ 
                flex: 1, 
                display: 'flex', 
                flexDirection: 'column', 
                p: 2,
                minHeight: 0,
                overflowY: 'auto',
                bgcolor: isChatEnabled ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.3)',
                opacity: isChatEnabled ? 1 : 0.6,
                borderRadius: '0 0 12px 12px',
                transition: 'all 0.2s ease-in-out',
              }}>
                {!isChatEnabled ? (
                  <Box sx={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    height: '100%',
                    color: 'rgba(255,255,255,0.5)',
                    fontSize: '0.9rem',
                    textAlign: 'center',
                    flexDirection: 'column',
                    gap: 1
                  }}>
                    <Typography variant="body2" sx={{ opacity: 0.7 }}>
                      Model Disabled
                    </Typography>
                    <Typography variant="caption" sx={{ opacity: 0.5 }}>
                      Enable chat to start messaging
                    </Typography>
                  </Box>
                ) : modelMessages.length === 0 ? (
                  <Box sx={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    height: '100%',
                    color: 'rgba(255,255,255,0.5)',
                    fontSize: '0.9rem',
                    flexDirection: 'column',
                    gap: 1
                  }}>
                    <Typography variant="body2" sx={{ opacity: 0.7 }}>
                      Ready to chat {model.name}
                    </Typography>
                    <Typography variant="caption" sx={{ opacity: 0.5 }}>
                      Send a message to start
                    </Typography>
                  </Box>
                ) : (
                  modelMessages.map((msg) => <ChatMessageBubble key={msg.id} message={msg} />)
                )}
              </Box>
            </Box>
          );
        })}
      </Box>
    </Box>
  );
};
