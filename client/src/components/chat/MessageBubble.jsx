import React, { useState } from 'react';
import { Box, Avatar, IconButton, Tooltip, CircularProgress } from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import ReplayIcon from '@mui/icons-material/Replay';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import PersonIcon from '@mui/icons-material/Person';
import MessageMarkdown from './MessageMarkdown';

export default function MessageBubble({ message, onRegenerate, isLastAssistant }) {
  const isUser = message.role === 'user';
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Box className={`flex gap-4 w-full group ${isUser ? 'flex-row-reverse' : 'flex-row'} items-start`}>
      <Avatar sx={{ bgcolor: isUser ? 'primary.main' : 'secondary.main', width: 36, height: 36 }}>
        {isUser ? <PersonIcon /> : <AutoAwesomeIcon />}
      </Avatar>
      
      <Box className={`flex flex-col max-w-[80%] ${isUser ? 'items-end' : 'items-start'}`}>
        <Box 
          className={`px-5 py-3 rounded-2xl relative ${
            isUser 
              ? 'bg-blue-600 text-white rounded-tr-sm' 
              : 'bg-gray-800 text-gray-100 rounded-tl-sm border border-gray-700'
          }`}
        >
          {message.attachments?.length > 0 && (
            <Box className="flex flex-wrap gap-2 mb-3">
              {message.attachments.map((att, i) => (
                <Box key={i} className="flex items-center gap-1 text-xs bg-black/40 px-2 py-1 rounded border border-white/10">
                  <span className="opacity-70">{att.type}:</span> {att.title}
                </Box>
              ))}
            </Box>
          )}

          {isUser ? (
            <Box sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{message.content}</Box>
          ) : (
            <MessageMarkdown content={message.content} />
          )}

          {message.interrupted && (
            <Box className="mt-2 text-xs text-red-400 border-t border-red-900/50 pt-2">
              Response interrupted.
            </Box>
          )}
        </Box>

        {/* Actions (visible on hover) */}
        <Box className={`flex items-center gap-1 mt-1 opacity-0 group-hover:opacity-100 transition-opacity ${isUser ? 'flex-row-reverse' : ''}`}>
          <Tooltip title={copied ? "Copied!" : "Copy"}>
            <IconButton size="small" onClick={handleCopy} sx={{ color: 'text.secondary' }}>
              <ContentCopyIcon sx={{ fontSize: 16 }} />
            </IconButton>
          </Tooltip>
          
          {!isUser && isLastAssistant && onRegenerate && (
            <Tooltip title="Regenerate">
              <IconButton size="small" onClick={onRegenerate} sx={{ color: 'text.secondary' }}>
                <ReplayIcon sx={{ fontSize: 16 }} />
              </IconButton>
            </Tooltip>
          )}
        </Box>
      </Box>
    </Box>
  );
}

export function StreamingBubble({ text, isError, onRetry }) {
  return (
    <Box className="flex gap-4 w-full flex-row items-start">
      <Avatar sx={{ bgcolor: 'secondary.main', width: 36, height: 36 }}>
        <AutoAwesomeIcon />
      </Avatar>
      
      <Box className="flex flex-col max-w-[80%] items-start">
        <Box className={`px-5 py-3 rounded-2xl rounded-tl-sm bg-gray-800 text-gray-100 border ${isError ? 'border-red-500' : 'border-gray-700'}`}>
          <MessageMarkdown content={text || ''} />
          {!text && !isError && (
             <Box className="flex gap-1 py-1">
               <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" />
               <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
               <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }} />
             </Box>
          )}
          {isError && (
             <Box className="mt-2 text-sm text-red-400">
               {isError}
               {onRetry && (
                 <button onClick={onRetry} className="ml-2 underline text-white">Retry</button>
               )}
             </Box>
          )}
        </Box>
      </Box>
    </Box>
  );
}
