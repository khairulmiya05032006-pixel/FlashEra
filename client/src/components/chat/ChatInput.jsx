import React, { useState, useRef, useEffect } from 'react';
import { Box, IconButton, Tooltip, CircularProgress } from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import StopIcon from '@mui/icons-material/Stop';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import CloseIcon from '@mui/icons-material/Close';

export default function ChatInput({ 
  onSend, 
  onStop, 
  isStreaming, 
  attachments = [], 
  onRemoveAttachment, 
  onOpenAttachMenu 
}) {
  const [text, setText] = useState('');
  const textareaRef = useRef(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 200) + 'px';
    }
  }, [text]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleSend = () => {
    if (!text.trim() || isStreaming) return;
    onSend(text);
    setText('');
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
  };

  return (
    <Box className="w-full bg-gray-900 border-t border-gray-800 p-4">
      <Box className="max-w-4xl mx-auto flex flex-col gap-2 relative">
        
        {/* Attachments Row */}
        {attachments.length > 0 && (
          <Box className="flex flex-wrap gap-2 px-2">
            {attachments.map((att, idx) => (
              <Box key={idx} className="flex items-center gap-1 bg-gray-800 border border-gray-700 rounded-full px-3 py-1 text-sm text-gray-200">
                <span className="opacity-50 mr-1">{att.type}</span>
                <span className="truncate max-w-[150px]">{att.title}</span>
                <IconButton size="small" sx={{ p: 0.5, ml: 0.5, color: 'gray' }} onClick={() => onRemoveAttachment(idx)}>
                  <CloseIcon sx={{ fontSize: 14 }} />
                </IconButton>
              </Box>
            ))}
          </Box>
        )}

        <Box className="flex items-end gap-2 bg-gray-800 rounded-2xl border border-gray-700 p-2 focus-within:border-brand-accent transition-colors">
          <Tooltip title="Attach context">
            <IconButton 
              onClick={onOpenAttachMenu}
              disabled={isStreaming}
              sx={{ color: 'text.secondary', '&:hover': { color: 'white' }, mb: 0.5 }}
            >
              <AttachFileIcon />
            </IconButton>
          </Tooltip>

          <textarea
            ref={textareaRef}
            value={text}
            onChange={e => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isStreaming}
            placeholder={isStreaming ? "Generating..." : "Message FlashEra AI..."}
            className="flex-1 max-h-[200px] bg-transparent text-white placeholder-gray-500 resize-none outline-none py-3 px-2 min-h-[48px]"
            rows={1}
          />

          <Box className="mb-0.5">
            {isStreaming ? (
              <Tooltip title="Stop generating">
                <IconButton onClick={onStop} color="error" sx={{ bgcolor: 'rgba(239,68,68,0.1)' }}>
                  <StopIcon />
                </IconButton>
              </Tooltip>
            ) : (
              <Tooltip title="Send message">
                <span>
                  <IconButton 
                    onClick={handleSend} 
                    disabled={!text.trim()} 
                    color="primary"
                    sx={{ bgcolor: text.trim() ? 'rgba(59,130,246,0.1)' : 'transparent' }}
                  >
                    <SendIcon />
                  </IconButton>
                </span>
              </Tooltip>
            )}
          </Box>
        </Box>
        
        <Box className="text-center">
           <span className="text-xs text-gray-500">AI can make mistakes. Verify important information.</span>
        </Box>
      </Box>
    </Box>
  );
}
