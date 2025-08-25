import React from 'react';
import { Box, Typography, Button, IconButton, Divider, Avatar, Tooltip } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import SettingsIcon from '@mui/icons-material/Settings';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { AIList } from './AIList';
import { useToast } from '../contexts/ToastContext';
import { useSidebar } from '../contexts/SidebarContext';
import { useNavigate } from 'react-router-dom';

export const Sidebar: React.FC = () => {
  const { isCollapsed, toggleSidebar } = useSidebar();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleAddModelClick = (event: React.MouseEvent<HTMLElement>) => {
    // Navigate to settings page with focus on add model form
    navigate('/settings?focus=add-model');
    // Remove focus from the button
    event.currentTarget.blur();
  };

  const handleSettingsClick = () => {
    navigate('/settings');
  };

  const handleLogoClick = () => {
    navigate('/dashboard');
  };

  return (
    <>
      <Box
        sx={{
          position: 'fixed',
          left: 0,
          top: 0,
          width: isCollapsed ? 80 : 280,
          height: '100vh',
          zIndex: 10,
          bgcolor: 'rgba(24, 28, 40, 0.85)',
          backdropFilter: 'blur(12px)',
          borderRight: '1.5px solid rgba(255,255,255,0.08)',
          display: 'flex',
          flexDirection: 'column',
          transition: 'width 0.3s ease-in-out',
          overflow: 'hidden',
        }}
      >
        {/* Top content (scrollable if needed) */}
        <Box sx={{ flex: 1, minHeight: 0, overflowY: 'auto', p: isCollapsed ? 1 : 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 4, justifyContent: isCollapsed ? 'center' : 'flex-start' }}>
            <Box 
              sx={{ 
                display: 'flex', 
                alignItems: 'center', 
                minWidth: '100%',
                cursor: 'pointer',

              }}
              onClick={handleLogoClick}
            >
              <Avatar sx={{ bgcolor: '#00ffe7', mr: isCollapsed ? 0 : 1, minWidth: 32 }}>
                <ChatBubbleOutlineIcon sx={{ color: '#222' }} />
              </Avatar>
              {!isCollapsed && (
                <Typography variant="h6" fontWeight={700} color="#fff" sx={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  ModelMatrix
                </Typography>
              )}
            </Box>
          </Box>
          
          {!isCollapsed && (
            <Button
              variant="contained"
              fullWidth
              startIcon={<AddIcon />}
              sx={{ 
                borderRadius: 2, 
                mb: 3, 
                fontWeight: 600,
                bgcolor:'#00ffe7',
                color:'#222',
                outline:'none',
                '&:focus': {
                  outline: 'none',
                  boxShadow: 'none',
                  bgcolor: '#00ffe7',
                },
                '&:focus-visible': {
                  outline: 'none',
                  boxShadow: 'none',
                  bgcolor: '#00ffe7',
                },
                '&:hover': {
                  bgcolor: '#00e6d1',
                },
              }}
              onClick={handleAddModelClick}
            >
              Add AI Model
            </Button>
          )}
          
          {isCollapsed ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
              <Tooltip title="Add AI Model" placement="right">
                <IconButton
                  onClick={handleAddModelClick}
                  sx={{
                    width: 48,
                    height: 48,
                    bgcolor: "#00ffe7",
                    color: '#222',
                    borderRadius: '50%',
                    '&:focus': {
                      outline: 'none',
                      boxShadow: 'none',
                      bgcolor: '#00ffe7',
                    },
                    '&:focus-visible': {
                      outline: 'none',
                      boxShadow: 'none',
                      bgcolor: '#00ffe7',
                    },
                    '&:hover': {
                      bgcolor: '#00e6d1',
                      transform: 'scale(1.05)',
                    },
                    transition: 'all 0.2s ease-in-out',
                  }}
                >
                  <AddIcon />
                </IconButton>
              </Tooltip>
            </Box>
          ) : (
            <AIList />
          )}
          
          {!isCollapsed && <Divider sx={{ bgcolor: 'rgba(255,255,255,0.08)', my: 2 }} />}
        </Box>
        
        {/* Bottom: Settings and Collapse toggle */}
        <Box sx={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: 1, 
          mt: 2, 
          mb: 1, 
          px: isCollapsed ? 1 : 2,
          flexDirection: isCollapsed ? 'column' : 'row'
        }}>
          <Box 
            sx={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: 1,
              cursor: 'pointer',
              borderRadius: 1,
              p: 0.5,
              transition: 'all 0.2s ease-in-out',
            }}
            onClick={handleSettingsClick}
          >
            <Tooltip title={isCollapsed ? "Settings" : ""} placement="right">
              <IconButton 
                sx={{ 
                  color:  'rgba(255,255,255,0.7)',
                  bgcolor: 'rgba(0,255,231,0.1)',
                  borderRadius: isCollapsed ? '50%' : '50%',
                  width: isCollapsed ? 48 : 'auto',
                  height: isCollapsed ? 48 : 'auto',
                  '&:focus': {
                    outline: 'none',
                    boxShadow: 'none',
                    bgcolor: 'rgba(0,255,231,0.1)',
                  },
                  '&:focus-visible': {
                    outline: 'none',
                    boxShadow: 'none',
                    bgcolor: 'rgba(0,255,231,0.1)',
                  },
                  '&:hover': {
                    color: 'rgba(255,255,255,0.7)',
                    bgcolor:  'rgba(0,255,231,0.1)',
                  },
                  transition: 'all 0.2s ease-in-out',
                }}
              >
                <SettingsIcon />
              </IconButton>
            </Tooltip>
            {!isCollapsed && (
              <Typography variant="body2" color="#fff">
                Settings
              </Typography>
            )}
          </Box>
          
          {!isCollapsed && <Box sx={{ flex: 1 }} />}
          
          <Tooltip title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"} placement="right">
            <IconButton
              onClick={toggleSidebar}
              sx={{
                color:'rgba(255,255,255,0.7)',
                bgcolor: 'rgba(0,255,231,0.1)',
                borderRadius: isCollapsed ? '50%' : '50%',
                width: isCollapsed ? 48 : 'auto',
                height: isCollapsed ? 48 : 'auto',
                '&:focus': {
                  outline: 'none',
                  boxShadow: 'none',
                  bgcolor: 'rgba(0,255,231,0.1)',
                },
                '&:focus-visible': {
                  outline: 'none',
                  boxShadow: 'none',
                  bgcolor: 'rgba(0,255,231,0.1)',
                },
                '&:hover': {
                  color:'rgba(255,255,255,0.7)',
                  bgcolor: 'rgba(0,255,231,0.1)',
                },
                transition: 'all 0.2s ease-in-out',
              }}
            >
              {isCollapsed ? <ChevronRightIcon /> : <ChevronLeftIcon />}
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {/* Add Model Popover */}
      {/* Removed AddModelPopover component */}
    </>
  );
};
