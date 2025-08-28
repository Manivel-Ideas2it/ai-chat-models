import React from 'react';
import { 
  Box, 
  Typography, 
  Switch, 
  Avatar, 
  ListItem, 
  ListItemButton, 
  ListItemIcon, 
  ListItemText,
  Divider,
  CircularProgress,
  List
} from '@mui/material';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import { useModelStore } from '../stores/modelStore';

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

export const AIList: React.FC = () => {
  const { models, visibleModels, toggleVisibility, isLoading } = useModelStore();

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
        <CircularProgress size={24} sx={{ color: '#00ffe7' }} />
      </Box>
    );
  }

  if (models.length === 0) {
    return (
      <Box sx={{ 
        display: 'flex', 
        flexDirection: 'column',
        alignItems: 'center', 
        justifyContent: 'center', 
        py: 3,
        px: 2,
        textAlign: 'center'
      }}>
        <Typography 
          variant="subtitle2" 
          color="#fff" 
          fontWeight={600} 
          sx={{ mb: 1, opacity: 0.8 }}
        >
          AI Models
        </Typography>
        <Divider sx={{ bgcolor: 'rgba(255,255,255,0.08)', mb: 2, width: '100%' }} />
        <Typography 
          variant="caption" 
          color="rgba(255,255,255,0.6)" 
          sx={{ mb: 1 }}
        >
          No models available
        </Typography>
        <Typography 
          variant="caption" 
          color="rgba(255,255,255,0.5)" 
          sx={{ fontSize: '0.7rem' }}
        >
          Add models in Settings
        </Typography>
      </Box>
    );
  }

  return (
    <Box>
      <Typography 
        variant="subtitle2" 
        color="#fff" 
        fontWeight={600} 
        sx={{ px: 2, py: 1, opacity: 0.8 }}
      >
        AI Models
      </Typography>
      <Divider sx={{ bgcolor: 'rgba(255,255,255,0.08)', mb: 1 }} />
      <List>
      {models.map((model) => (
        <ListItem 
        key={model.id} 
          disablePadding 
          sx={{ 
            '&:hover': { 
              bgcolor: 'rgba(255,255,255,0.05)' 
            } 
          }}
        >
          <ListItemButton 
            sx={{ 
              py: 1, 
              px: 2,
              '&:hover': { 
                bgcolor: 'rgba(255,255,255,0.05)' 
              }
            }}
            onClick={() => toggleVisibility(model.id)}
          >
            <ListItemIcon sx={{ minWidth: 40 }}>
              <Avatar 
                sx={{ 
                  bgcolor: 'rgba(0,255,231,0.08)', 
                  width: 32, 
                  height: 32,
                  opacity: visibleModels[model.id] ? 1 : 0.5
                }}
                >
                {modelIcons[model.name] || <SmartToyIcon />}
              </Avatar>
            </ListItemIcon>
            <ListItemText
              primary={
                <Typography 
                  variant="body2" 
                  color="#fff" 
                  sx={{ 
                    opacity: visibleModels[model.id] ? 1 : 0.6,
                    fontWeight: visibleModels[model.id] ? 500 : 400
                  }}
                  >
                  {model.name}
                </Typography>
              }
              />
            <Switch
              checked={!!visibleModels[model.id]}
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
          </ListItemButton>
        </ListItem>
      ))}      
      </List>
    </Box>
  );
};
