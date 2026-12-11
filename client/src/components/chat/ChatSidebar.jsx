import React, { useState, useEffect } from 'react';
import { Box, Typography, IconButton, List, ListItem, ListItemButton, ListItemText, Tooltip, Menu, MenuItem } from '@mui/material';
import { NavLink, useNavigate, useParams } from 'react-router-dom';
import AddIcon from '@mui/icons-material/Add';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import { chatApi } from '../../services/chatApi';

export default function ChatSidebar() {
  const [conversations, setConversations] = useState([]);
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedConvId, setSelectedConvId] = useState(null);
  const navigate = useNavigate();
  const { id } = useParams();

  useEffect(() => {
    loadConversations();
  }, [id]); // Reload when ID changes to catch newly created ones

  const loadConversations = async () => {
    try {
      const res = await chatApi.getConversations();
      setConversations(res.data.conversations);
    } catch (err) {
      console.error('Failed to load conversations:', err);
    }
  };

  const handleMenuClick = (e, convId) => {
    e.preventDefault();
    e.stopPropagation();
    setAnchorEl(e.currentTarget);
    setSelectedConvId(convId);
  };

  const handleClose = () => {
    setAnchorEl(null);
    setSelectedConvId(null);
  };

  const handleDelete = async () => {
    if (!selectedConvId) return;
    try {
      await chatApi.deleteConversation(selectedConvId);
      setConversations(prev => prev.filter(c => c._id !== selectedConvId));
      if (id === selectedConvId) {
        navigate('/chat');
      }
    } catch (err) {
      console.error(err);
    }
    handleClose();
  };

  return (
    <Box className="w-64 border-r border-gray-800 bg-gray-900 hidden md:flex flex-col h-full">
      <Box className="p-4 border-b border-gray-800 flex justify-between items-center">
        <Typography variant="h6" className="text-white">AI Chat</Typography>
        <Tooltip title="New Chat">
          <IconButton size="small" onClick={() => navigate('/chat')} sx={{ color: 'white', bgcolor: 'rgba(255,255,255,0.1)' }}>
            <AddIcon />
          </IconButton>
        </Tooltip>
      </Box>

      <Box className="flex-1 overflow-y-auto py-2">
        <List sx={{ px: 1 }}>
          {conversations.map((conv) => (
            <NavLink
              key={conv._id}
              to={`/chat/${conv._id}`}
              style={{ textDecoration: 'none', color: 'inherit' }}
            >
              {({ isActive }) => (
                <ListItem disablePadding sx={{ mb: 0.5 }}>
                  <ListItemButton
                    sx={{
                      borderRadius: '8px',
                      bgcolor: isActive ? 'rgba(59,130,246,0.15)' : 'transparent',
                      color: isActive ? '#60A5FA' : 'text.secondary',
                      '&:hover': {
                        bgcolor: isActive ? 'rgba(59,130,246,0.2)' : 'rgba(255, 255, 255, 0.05)',
                        color: isActive ? '#60A5FA' : 'text.primary',
                      }
                    }}
                  >
                    <ChatBubbleOutlineIcon sx={{ fontSize: 18, mr: 1.5, opacity: 0.7 }} />
                    <ListItemText 
                      primary={conv.title || 'New Conversation'} 
                      primaryTypographyProps={{ 
                        fontSize: '14px', 
                        noWrap: true,
                        fontWeight: isActive ? 600 : 400
                      }}
                    />
                    <IconButton 
                      size="small" 
                      onClick={(e) => handleMenuClick(e, conv._id)}
                      sx={{ opacity: isActive ? 1 : 0, color: 'inherit', '&:hover': { opacity: 1 } }}
                      className="group-hover:opacity-100"
                    >
                      <MoreVertIcon sx={{ fontSize: 16 }} />
                    </IconButton>
                  </ListItemButton>
                </ListItem>
              )}
            </NavLink>
          ))}
          {conversations.length === 0 && (
            <Typography variant="body2" color="text.secondary" align="center" sx={{ mt: 4 }}>
              No recent chats
            </Typography>
          )}
        </List>
      </Box>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleClose}
        PaperProps={{ sx: { bgcolor: '#1e1e1e', color: 'white', border: '1px solid #333' } }}
      >
        <MenuItem onClick={handleDelete} sx={{ color: '#ef4444' }}>Delete Chat</MenuItem>
      </Menu>
    </Box>
  );
}
