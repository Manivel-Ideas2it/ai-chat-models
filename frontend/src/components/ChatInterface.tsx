import React, { useEffect, useState } from 'react';
import { Box, Typography, Switch, Avatar, CircularProgress } from '@mui/material';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import { useModelStore } from '../stores/modelStore';
import axios from 'axios';
import ReactMarkdown from 'react-markdown';

export interface ChatMessage {
  id: string;
  sender: 'user' | 'model';
  content: string;
  timestamp: string;
  modelId: number;
}

interface ChatMessageWithStatus extends ChatMessage {
  status: 'sending' | 'sent' | 'error';
  modelName?: string;
  isUser?: boolean;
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
    {message.sender === 'user' ? (
      <Typography variant="body2" sx={{ wordBreak: 'break-word' }}>
        {message.content}
      </Typography>
    ) : (
      <Box sx={{ 
        '& h1, & h2, & h3, & h4, & h5, & h6': { 
          color: '#fff', 
          margin: '8px 0 4px 0',
          fontWeight: 600
        },
        '& h1': { fontSize: '1.5rem' },
        '& h2': { fontSize: '1.3rem' },
        '& h3': { fontSize: '1.1rem' },
        '& h4': { fontSize: '1rem' },
        '& p': { margin: '4px 0', lineHeight: 1.5 },
        '& ul, & ol': { margin: '8px 0', paddingLeft: '20px' },
        '& li': { margin: '2px 0' },
        '& code': { 
          backgroundColor: 'rgba(255,255,255,0.1)', 
          padding: '2px 4px', 
          borderRadius: '3px',
          fontFamily: 'monospace'
        },
        '& pre': { 
          backgroundColor: 'rgba(0,0,0,0.3)', 
          padding: '12px', 
          borderRadius: '6px',
          overflow: 'auto',
          margin: '8px 0'
        },
        '& pre code': { 
          backgroundColor: 'transparent', 
          padding: 0 
        },
        '& strong, & b': { fontWeight: 600 },
        '& em, & i': { fontStyle: 'italic' },
        '& blockquote': { 
          borderLeft: '3px solid #00ffe7', 
          paddingLeft: '12px', 
          margin: '8px 0',
          fontStyle: 'italic'
        }
      }}>
        <ReactMarkdown>{message.content}</ReactMarkdown>
      </Box>
    )}
    {/* <Typography variant="caption" color="rgba(255,255,255,0.5)" sx={{ float: 'right', mt: 0.5 }}>
      {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
    </Typography> */}
  </Box>
);

export const ChatInterface: React.FC<ChatInterfaceProps> = ({ messages }) => {
  const { models, visibleModels, chatEnabledModels, setModels, toggleChatEnabled, isLoading, getChatHistory, clearChatHistory } = useModelStore();
  
  // Refs for auto-scrolling chat containers
  const chatRefs = React.useRef<{ [key: number]: HTMLDivElement | null }>({});
  
  // Auto-scroll to bottom when messages change
  React.useEffect(() => {
    const enabledModels = models.filter(model => chatEnabledModels[model.id]);
    enabledModels.forEach(model => {
      const chatContainer = chatRefs.current[model.id];
      if (chatContainer) {
        const modelMessages = messages.filter((msg) => msg.modelId === model.id);
        if (modelMessages.length > 0) {
          // Always scroll to bottom when new messages arrive
          setTimeout(() => {
            chatContainer.scrollTo({
              top: chatContainer.scrollHeight,
              behavior: 'smooth'
            });
          }, 100);
        }
      }
    });
  }, [messages, chatEnabledModels, models]);
  


  // Load models if not already loaded
  useEffect(() => {
    if (models.length === 0) {
      const loadModels = async () => {
        try {
          const res = await axios.get('/api/models');
          const modelsData = res.data;
          
          // Ensure models is an array
          const modelsArray = Array.isArray(modelsData) ? modelsData : [];
          setModels(modelsArray);
        } catch (error) {
          console.error('Failed to load models:', error);
          // Start with empty models array if API fails
          setModels([]);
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
  if (isLoading) {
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

  // Show empty state when no models are available
  if (models.length === 0) {
    return (
      <Box sx={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        flex: 1,
        color: 'rgba(255,255,255,0.6)',
        fontSize: '1.1rem',
        flexDirection: 'column',
        gap: 2,
        textAlign: 'center'
      }}>
        <Typography variant="h6" color="#fff" sx={{ opacity: 0.8 }}>
          No AI Models Available
        </Typography>
        <Typography variant="body2" sx={{ opacity: 0.6, maxWidth: 400 }}>
          Add AI models from the Settings page to start chatting. 
          You can add OpenAI, Google Gemini, Hugging Face, and other AI models.
        </Typography>
      </Box>
    );
  }

  // Show message when no visible models are selected
  if (visibleModelsList.length === 0) {
    return (
      <Box sx={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        flex: 1,
        color: 'rgba(255,255,255,0.6)',
        fontSize: '1.1rem',
        flexDirection: 'column',
        gap: 2,
        textAlign: 'center'
      }}>
        <Typography variant="h6" color="#fff" sx={{ opacity: 0.8 }}>
          No Models Selected
        </Typography>
        <Typography variant="body2" sx={{ opacity: 0.6, maxWidth: 400 }}>
          Enable models in the sidebar to start chatting with them.
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ 
      width: '100%',
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      flex: 1,
      overflow: 'hidden',
      p: 1 // Add padding around the chat interface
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
          // const isVisible = visibleModels[model.id];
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
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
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
                  {isChatEnabled && (
                    <Typography
                      variant="caption"
                      sx={{
                        color: 'rgba(255,255,255,0.6)',
                        cursor: 'pointer',
                        '&:hover': { color: '#00ffe7' },
                        fontSize: '0.7rem'
                      }}
                      onClick={async () => {
                        if (confirm(`Clear chat history for ${model.name}?`)) {
                          try {
                            await clearChatHistory(model.id);
                            // Refresh the page to clear current messages
                            window.location.reload();
                          } catch (error) {
                            console.error('Failed to clear chat history:', error);
                          }
                        }
                      }}
                    >
                      Clear History
                    </Typography>
                  )}
                </Box>
              </Box>

              {/* Chat Content */}
              <Box 
                ref={(el: HTMLDivElement | null) => {
                  chatRefs.current[model.id] = el;
                }}
                sx={{ 
                  flex: 1, 
                  display: 'flex', 
                  flexDirection: 'column', 
                  p: 2,
                  minHeight: 0,
                  overflowY: 'auto',
                  scrollbarWidth: 'none',
                  bgcolor: isChatEnabled ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.3)',
                  opacity: isChatEnabled ? 1 : 0.6,
                  borderRadius: '0 0 12px 12px',
                  transition: 'all 0.2s ease-in-out',
                }}
              >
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
