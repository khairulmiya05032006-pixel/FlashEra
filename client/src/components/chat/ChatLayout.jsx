import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Box, Typography, IconButton, CircularProgress } from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import AddIcon from '@mui/icons-material/Add';
import ChatInput from './ChatInput';
import ChatSidebar from './ChatSidebar';
import AttachContextModal from './AttachContextModal';
import MessageBubble, { StreamingBubble } from './MessageBubble';
import { chatApi } from '../../services/chatApi';
import { useChatStream } from '../../hooks/chat/useChatStream';

export default function ChatLayout() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { streamMessage, stopStream, isStreaming } = useChatStream();

  const [conversation, setConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [streamData, setStreamData] = useState({ text: '', error: null });
  
  const messagesEndRef = useRef(null);
  const [attachments, setAttachments] = useState([]);
  const [attachModalOpen, setAttachModalOpen] = useState(false);

  useEffect(() => {
    if (id) {
      loadConversation(id);
    } else {
      setConversation(null);
      setMessages([]);
    }
  }, [id]);

  useEffect(() => {
    scrollToBottom();
  }, [messages, streamData.text]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadConversation = async (convId) => {
    setLoading(true);
    try {
      const res = await chatApi.getConversation(convId);
      setConversation(res.data.conversation);
      setMessages(res.data.messages);
    } catch (err) {
      console.error(err);
      navigate('/chat');
    } finally {
      setLoading(false);
    }
  };

  const handleSend = async (text) => {
    const currentAttachments = [...attachments];
    setAttachments([]);
    let currentId = id;
    if (!currentId) {
      const res = await chatApi.createConversation({ title: 'New chat' });
      currentId = res.data.conversation._id;
      navigate(`/chat/${currentId}`, { replace: true });
    }

    const tempUserMsg = { _id: Date.now(), role: 'user', content: text, attachments: currentAttachments };
    setMessages(prev => [...prev, tempUserMsg]);
    setStreamData({ text: '', error: null });

    await streamMessage({
      url: `/api/chat/conversations/${currentId}/messages`,
      body: { content: text, attachments: currentAttachments },
      onChunk: (chunk) => setStreamData(prev => ({ ...prev, text: prev.text + chunk })),
      onDone: (data) => {
         if (data.interrupted) {
            loadConversation(currentId);
         } else {
            loadConversation(currentId);
         }
      },
      onError: (err) => {
         setStreamData(prev => ({ ...prev, error: err.message }));
      }
    });
  };

  return (
    <Box className="flex h-screen bg-black overflow-hidden">
      {/* Sidebar Placeholder */}
      <ChatSidebar />

      {/* Main Chat Area */}
      <Box className="flex-1 flex flex-col relative">
        {/* Header */}
        <Box className="h-14 border-b border-gray-800 flex items-center px-4 bg-gray-900/50 backdrop-blur">
          <Typography variant="subtitle1" className="text-gray-200">
            {conversation ? conversation.title : 'New chat'}
          </Typography>
        </Box>

        {/* Messages */}
        <Box className="flex-1 overflow-y-auto p-4 md:p-8 scroll-smooth">
          <Box className="max-w-4xl mx-auto flex flex-col gap-6">
            {!id && !loading && (
               <Box className="text-center mt-20">
                 <Typography variant="h4" className="text-white mb-2">How can I help you today?</Typography>
               </Box>
            )}

            {messages.map((msg, idx) => (
              <MessageBubble 
                key={msg._id} 
                message={msg} 
                isLastAssistant={msg.role === 'assistant' && idx === messages.length - 1} 
              />
            ))}

            {isStreaming && (
              <StreamingBubble text={streamData.text} isError={streamData.error} />
            )}
            
            {streamData.error && !isStreaming && (
              <StreamingBubble text={streamData.text} isError={streamData.error} />
            )}

            <div ref={messagesEndRef} />
          </Box>
        </Box>

        {/* Input */}
        <ChatInput 
          onSend={handleSend}
          onStop={stopStream}
          isStreaming={isStreaming}
          attachments={attachments}
          onRemoveAttachment={(idx) => setAttachments(prev => prev.filter((_, i) => i !== idx))}
          onOpenAttachMenu={() => setAttachModalOpen(true)}
        />
      </Box>
    </Box>
  );
}




