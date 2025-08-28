import React from 'react';
import { Box } from '@mui/material';
import { Sidebar } from './Sidebar';
import { useSidebar } from '../contexts/SidebarContext';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { isCollapsed } = useSidebar();

  return (
    <Box sx={{ 
      minHeight: '100vh', 
      width: '100%', 
      bgcolor: 'transparent',
      overflow: 'hidden' // Prevent horizontal scroll
    }}>
      <Sidebar />
              <Box
          sx={{
            ml: isCollapsed ? '80px' : '280px',
            height: '100vh',
            background: 'radial-gradient(circle at 50% 0%, #22304a 0%, #10131a 100%)',
            display: 'flex',
            flexDirection: 'column',
            overflowY: 'auto', // Allow vertical scrolling
            overflowX: 'hidden', // Prevent horizontal scroll
            transition: 'margin-left 0.3s ease-in-out',
            width: `calc(100% - ${isCollapsed ? '80px' : '280px'})`,
            boxSizing: 'border-box',
          }}
        >
        {children}
      </Box>
    </Box>
  );
};
