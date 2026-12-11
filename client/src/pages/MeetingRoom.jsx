import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import { Mic, MicOff, Video as VideoIcon, VideoOff, PhoneOff, MonitorUp, MonitorX, MessageSquare, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import AiPromptBox from '../components/ai/AiPromptBox';
import { AiTasksDialog } from '../components/ai/AiResultDialog';
import { useAi } from '../hooks/useAi';

export default function MeetingRoom() {
  const { roomCode } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [meeting, setMeeting] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Media states
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  
  // Chat
  const [chatOpen, setChatOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [msgInput, setMsgInput] = useState('');

  const ai = useAi();

  const [aiTasksDialog, setAiTasksDialog] = useState({ open: false, tasks: [] });

  const handleAiPrompt = async (prompt) => {
    const lower = prompt.toLowerCase();
    
    // Combine chat for context
    const chatContent = messages.filter(m => !m.system).map(m => `${m.sender}: ${m.text}`).join('\n');
    if (!chatContent) {
      ai.setError('No chat history to analyze.');
      return;
    }

    try {
      if (lower.includes('title')) {
        const res = await ai.request('generateTitle', { content: chatContent });
        if (res && res.title) {
          const aiMsg = { sender: 'AI Assistant', text: `Suggested Title: ${res.title}`, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), system: false };
          setMessages(prev => [...prev, aiMsg]);
        }
      } else if (lower.includes('task') || lower.includes('action')) {
        const res = await ai.request('meetingActionItems', { content: chatContent });
        if (res && res.tasks) {
          setAiTasksDialog({ open: true, tasks: res.tasks });
        }
      } else {
        ai.setError("Try asking to 'generate title' or 'extract action items'.");
      }
    } catch (err) {
      // useAi handles setting ai.error
    }
  };

  const handleAddTasks = async (tasksToAdd) => {
    try {
      for (const task of tasksToAdd) {
        await api.post('/tasks', { title: task.title, status: 'TODO', priority: task.priority });
      }
      const aiMsg = { sender: 'AI Assistant', text: `Extracted ${tasksToAdd.length} action items and saved them to your Tasks.`, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), system: false };
      setMessages(prev => [...prev, aiMsg]);
    } catch (err) {
      ai.setError("Failed to save tasks.");
    }
  };

  const socketRef = useRef();
  const localVideoRef = useRef();
  const peersRef = useRef({});
  const participantNamesRef = useRef({});
  const localStreamRef = useRef();
  const screenStreamRef = useRef();
  const iceServersRef = useRef([]);

  // UI state for remote videos
  const [remoteStreams, setRemoteStreams] = useState([]);
  const [remoteMediaStates, setRemoteMediaStates] = useState({});

  // Fetch ICE servers and meeting data
  useEffect(() => {
    const initRoom = async () => {
      try {
        const iceRes = await api.get('/meetings/ice-servers');
        if (iceRes.data.success) {
          iceServersRef.current = iceRes.data.data;
          if (iceServersRef.current.length === 0) {
            console.warn("No STUN/TURN servers provided.");
          }
        }
        
        const meetRes = await api.get(`/meetings/validate/${roomCode}`);
        if (meetRes.data.success) {
          setMeeting(meetRes.data.data);
        }
        
        startLocalStream();
      } catch (err) {
        setError('Invalid room code or permission denied.');
        setLoading(false);
      }
    };
    initRoom();
    
    return () => {
      cleanup();
    };
  }, [roomCode]);

  const cleanup = () => {
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach(track => track.stop());
    }
    if (screenStreamRef.current) {
      screenStreamRef.current.getTracks().forEach(track => track.stop());
    }
    Object.values(peersRef.current).forEach(peer => peer.close());
    if (socketRef.current) {
      socketRef.current.disconnect();
    }
  };

  const startLocalStream = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      if (localStreamRef.current) {
        // Stop the new stream if we already have one (StrictMode)
        stream.getTracks().forEach(track => track.stop());
        return;
      }
      localStreamRef.current = stream;
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }
      setLoading(false);
      connectSocket();
    } catch (err) {
      console.error('Failed to get media devices', err);
      setError('Camera/Microphone access denied or not available.');
      setLoading(false);
    }
  };

  const connectSocket = () => {
    if (socketRef.current) return; // Prevent double initialization in StrictMode
    socketRef.current = io('/', { path: '/socket.io' }); // Rely on Vite proxy in dev, same origin in prod

    socketRef.current.emit('join-room', roomCode, { id: user._id, name: user.name });
    
    // Broadcast our initial media state
    setTimeout(() => {
      socketRef.current.emit('media-state', roomCode, { isVideoOff, isMuted });
    }, 1000);

    socketRef.current.on('room-full', () => {
      setError('Room is full (max 6 participants).');
      socketRef.current.disconnect();
    });

    socketRef.current.on('room-participants', (participants) => {
      participants.forEach(p => {
        if (p.name) participantNamesRef.current[p.id] = p.name;
        createPeerConnection(p.id, true);
      });
    });

    socketRef.current.on('participant-joined', (socketId, profile) => {
      if (profile && profile.name) participantNamesRef.current[socketId] = profile.name;
      createPeerConnection(socketId, false);
      addMessage({ system: true, text: `${profile?.name || 'Unknown'} joined the room.` });
    });

    socketRef.current.on('participant-left', (socketId) => {
      if (peersRef.current[socketId]) {
        peersRef.current[socketId].close();
        delete peersRef.current[socketId];
      }
      setRemoteStreams(prev => prev.filter(s => s.socketId !== socketId));
    });

    socketRef.current.on('offer', async (socketId, offer) => {
      const pc = peersRef.current[socketId] || createPeerConnection(socketId, false);
      await pc.setRemoteDescription(new RTCSessionDescription(offer));
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      socketRef.current.emit('answer', socketId, answer);
    });

    socketRef.current.on('answer', async (socketId, answer) => {
      const pc = peersRef.current[socketId];
      if (pc) {
        await pc.setRemoteDescription(new RTCSessionDescription(answer));
      }
    });

    socketRef.current.on('ice-candidate', (socketId, candidate) => {
      const pc = peersRef.current[socketId];
      if (pc && candidate) {
        pc.addIceCandidate(new RTCIceCandidate(candidate)).catch(e => console.error(e));
      }
    });

    socketRef.current.on('chat-message', (socketId, message) => {
      addMessage(message);
    });
  };

  const createPeerConnection = (socketId, isInitiator) => {
    if (peersRef.current[socketId]) {
      return peersRef.current[socketId];
    }
    
    const pc = new RTCPeerConnection({ iceServers: iceServersRef.current });
    peersRef.current[socketId] = pc;

    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach(track => {
        pc.addTrack(track, localStreamRef.current);
      });
    }

    pc.onicecandidate = (event) => {
      if (event.candidate) {
        socketRef.current.emit('ice-candidate', socketId, event.candidate);
      }
    };

    pc.ontrack = (event) => {
      setRemoteStreams(prev => {
        const existing = prev.find(s => s.socketId === socketId);
        if (existing) return prev; // Stream already added
        return [...prev, { socketId, name: participantNamesRef.current[socketId], stream: event.streams[0] }];
      });
    };

    if (isInitiator) {
      const initOffer = async () => {
        try {
          const offer = await pc.createOffer();
          await pc.setLocalDescription(offer);
          socketRef.current.emit('offer', socketId, offer);
        } catch (err) {
          console.error("Offer creation error:", err);
        }
      };
      initOffer();
    }

    return pc;
  };

  const toggleMute = () => {
    const audioTrack = localStreamRef.current?.getAudioTracks()[0];
    if (audioTrack) {
      audioTrack.enabled = !audioTrack.enabled;
      setIsMuted(!audioTrack.enabled);
    }
  };

  const toggleVideo = () => {
    const videoTrack = localStreamRef.current?.getVideoTracks()[0];
    if (videoTrack) {
      videoTrack.enabled = !videoTrack.enabled;
      setIsVideoOff(!videoTrack.enabled);
    }
  };

  const toggleScreenShare = async () => {
    if (!isScreenSharing) {
      try {
        const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
        screenStreamRef.current = screenStream;
        
        const videoTrack = screenStream.getVideoTracks()[0];
        
        // Replace track for all peers
        Object.values(peersRef.current).forEach(pc => {
          const sender = pc.getSenders().find(s => s.track.kind === 'video');
          if (sender) {
            sender.replaceTrack(videoTrack);
          }
        });

        // Local UI update
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = screenStream;
        }

        videoTrack.onended = () => {
          stopScreenShare();
        };

        setIsScreenSharing(true);
        socketRef.current.emit('screen-share-state', roomCode, true);
      } catch (err) {
        console.error('Failed to share screen', err);
      }
    } else {
      stopScreenShare();
    }
  };

  const stopScreenShare = () => {
    if (screenStreamRef.current) {
      screenStreamRef.current.getTracks().forEach(t => t.stop());
    }
    const videoTrack = localStreamRef.current?.getVideoTracks()[0];
    Object.values(peersRef.current).forEach(pc => {
      const sender = pc.getSenders().find(s => s.track?.kind === 'video');
      if (sender && videoTrack) {
        sender.replaceTrack(videoTrack);
      }
    });

    if (localVideoRef.current) {
      localVideoRef.current.srcObject = localStreamRef.current;
    }
    
    setIsScreenSharing(false);
    socketRef.current.emit('screen-share-state', roomCode, false);
  };

  const leaveRoom = () => {
    cleanup();
    navigate('/meetings');
  };

  const addMessage = (msg) => {
    setMessages(prev => [...prev, msg]);
  };

  const sendChatMessage = (e) => {
    e.preventDefault();
    if (!msgInput.trim()) return;
    const msg = { text: msgInput, sender: user.name, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
    socketRef.current.emit('chat-message', roomCode, msg);
    setMsgInput('');
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100vh-8rem)]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-brand-accent border-b-2 mb-4"></div>
        <p className="text-gray-400">Requesting camera access and joining room...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100vh-8rem)]">
        <div className="bg-red-500/10 border border-red-500/50 text-red-400 p-6 rounded-xl max-w-md text-center">
          <PhoneOff className="w-12 h-12 mx-auto mb-4" />
          <h2 className="text-xl font-bold mb-2">Connection Failed</h2>
          <p>{error}</p>
          <button onClick={() => navigate('/meetings')} className="mt-6 bg-gray-800 hover:bg-gray-700 text-white px-4 py-2 rounded-lg transition-colors">
            Back to Meetings
          </button>
        </div>
      </div>
    );
  }

  // Calculate grid columns based on participant count (1 local + N remote)
  const totalVideos = 1 + remoteStreams.length;
  let gridClass = "grid-cols-1 md:grid-cols-2";
  if (totalVideos === 1) gridClass = "grid-cols-1";
  else if (totalVideos === 2) gridClass = "grid-cols-1 md:grid-cols-2";
  else if (totalVideos <= 4) gridClass = "grid-cols-2";
  else gridClass = "grid-cols-2 md:grid-cols-3";

  return (
    <div className="flex h-[calc(100vh-8rem)] gap-4">
      {/* Video Area */}
      <div className="flex-1 flex flex-col bg-gray-900 rounded-xl border border-gray-800 overflow-hidden relative">
        {/* Header Overlay */}
        <div className="absolute top-0 left-0 right-0 p-4 bg-gradient-to-b from-black/80 to-transparent z-10 flex justify-between items-center pointer-events-none">
          <h2 className="text-white font-bold text-lg drop-shadow-md">{meeting?.title || 'Meeting Room'}</h2>
          <span className="bg-red-500 text-white text-xs px-2 py-1 rounded font-bold uppercase tracking-wider animate-pulse">Live</span>
        </div>

        {/* Video Grid */}
        <div className={`flex-1 p-2 grid gap-2 ${gridClass} overflow-y-auto`}>
          {/* Local Video */}
          <div className="relative bg-gray-800 rounded-lg overflow-hidden flex items-center justify-center">
            <video 
              ref={localVideoRef} 
              autoPlay 
              muted 
              playsInline 
              className={`w-full h-full object-cover ${isVideoOff ? 'hidden' : 'block'} ${isScreenSharing ? '' : '-scale-x-100'}`}
            />
            {isVideoOff && (
              <div className="absolute inset-0 flex items-center justify-center bg-gray-800">
                <div className="w-20 h-20 bg-gray-700 rounded-full flex items-center justify-center text-3xl font-bold text-gray-400">
                  {user.name.charAt(0)}
                </div>
              </div>
            )}
            <div className="absolute bottom-3 left-3 bg-black/60 px-2 py-1 rounded text-white text-sm font-medium backdrop-blur-sm flex items-center gap-2">
              You {isMuted && <MicOff className="w-3 h-3 text-red-400" />}
            </div>
          </div>

          {/* Remote Videos */}
          {remoteStreams.map((rs, idx) => {
            const state = remoteMediaStates[rs.socketId] || {};
            const displayName = rs.name || `Participant ${idx + 1}`;
            return (
            <div key={rs.socketId} className="relative bg-gray-800 rounded-lg overflow-hidden flex items-center justify-center shadow-lg">
              <video 
                autoPlay 
                playsInline 
                ref={el => { if (el && el.srcObject !== rs.stream) el.srcObject = rs.stream; }}
                className={`w-full h-full object-cover ${state.isVideoOff ? 'hidden' : 'block'}`}
              />
              {state.isVideoOff && (
                <div className="absolute inset-0 flex items-center justify-center bg-gray-800">
                  <div className="w-20 h-20 bg-gray-700 rounded-full flex items-center justify-center text-3xl font-bold text-gray-400 uppercase">
                    {displayName.charAt(0)}
                  </div>
                </div>
              )}
              <div className="absolute bottom-3 left-3 bg-black/60 px-2 py-1 rounded text-white text-sm font-medium backdrop-blur-sm flex items-center gap-2">
                {displayName} {state.isMuted && <MicOff className="w-3 h-3 text-red-400" />}
              </div>
            </div>
          )})}
        </div>

        {/* Controls */}
        <div className="h-20 bg-gray-900 border-t border-gray-800 flex items-center justify-center gap-4 shrink-0">
          <button onClick={toggleMute} className={`p-4 rounded-full transition-colors ${isMuted ? 'bg-red-500/20 text-red-500 hover:bg-red-500/30' : 'bg-gray-800 text-white hover:bg-gray-700'}`}>
            {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>
          <button onClick={toggleVideo} className={`p-4 rounded-full transition-colors ${isVideoOff ? 'bg-red-500/20 text-red-500 hover:bg-red-500/30' : 'bg-gray-800 text-white hover:bg-gray-700'}`}>
            {isVideoOff ? <VideoOff className="w-5 h-5" /> : <VideoIcon className="w-5 h-5" />}
          </button>
          <button onClick={toggleScreenShare} className={`p-4 rounded-full transition-colors ${isScreenSharing ? 'bg-brand-accent text-gray-900 hover:bg-[#d6b01a]' : 'bg-gray-800 text-white hover:bg-gray-700'}`}>
            {isScreenSharing ? <MonitorX className="w-5 h-5" /> : <MonitorUp className="w-5 h-5" />}
          </button>
          <button onClick={() => setChatOpen(!chatOpen)} className={`p-4 rounded-full transition-colors md:hidden ${chatOpen ? 'bg-brand-accent text-gray-900' : 'bg-gray-800 text-white'}`}>
            <MessageSquare className="w-5 h-5" />
          </button>
          <button onClick={leaveRoom} className="p-4 rounded-full bg-red-600 text-white hover:bg-red-700 transition-colors ml-4 shadow-lg shadow-red-900/50">
            <PhoneOff className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Chat Sidebar */}
      <div className={`${chatOpen ? 'flex' : 'hidden'} md:flex flex-col w-80 bg-gray-900 border border-gray-800 rounded-xl overflow-hidden shrink-0 absolute md:relative right-4 md:right-0 top-[104px] md:top-0 bottom-4 md:bottom-0 z-20 shadow-2xl md:shadow-none transition-all`}>
        <div className="p-4 border-b border-gray-800 flex justify-between items-center bg-gray-800/50">
          <h3 className="font-bold text-white flex items-center gap-2">
            <MessageSquare className="w-4 h-4" /> Meeting Chat
          </h3>
          <button onClick={() => setChatOpen(false)} className="md:hidden text-gray-400"><X className="w-5 h-5" /></button>
        </div>
        
        <div className="flex-1 p-4 overflow-y-auto flex flex-col gap-3">
          {messages.map((msg, i) => (
            msg.system ? (
              <div key={i} className="text-center text-xs text-gray-500 my-2">{msg.text}</div>
            ) : (
              <div key={i} className={`flex flex-col ${msg.sender === user.name ? 'items-end' : 'items-start'}`}>
                <div className="text-xs text-gray-500 mb-1 flex gap-2">
                  <span>{msg.sender === user.name ? 'You' : msg.sender}</span>
                  <span>{msg.time}</span>
                </div>
                <div className={`px-3 py-2 rounded-lg text-sm max-w-[90%] ${msg.sender === user.name ? 'bg-brand-accent text-gray-900 rounded-tr-none' : 'bg-gray-800 text-gray-200 rounded-tl-none'}`}>
                  {msg.text}
                </div>
              </div>
            )
          ))}
        </div>

                <div className="p-3 border-t border-gray-800 bg-gray-900">
          <AiPromptBox 
            onSubmit={handleAiPrompt} 
            isLoading={ai.isLoading} 
            error={ai.error} 
            placeholder="Ask AI for title or action items..." 
          />
        </div>
        <form onSubmit={sendChatMessage} className="p-3 border-t border-gray-800 bg-gray-800/30">
          <div className="flex gap-2">
            <input 
              type="text" 
              placeholder="Type message..." 
              className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-brand-accent"
              value={msgInput}
              onChange={(e) => setMsgInput(e.target.value)}
            />
            <button type="submit" className="bg-brand-accent hover:bg-[#d6b01a] text-gray-900 px-3 py-2 rounded-lg text-sm font-bold transition-colors">
              Send
            </button>
          </div>
        </form>
      </div>
      {/* AI Tasks Dialog */}
      <AiTasksDialog
        open={aiTasksDialog.open}
        onClose={() => setAiTasksDialog({ ...aiTasksDialog, open: false })}
        onAddTasks={handleAddTasks}
        tasks={aiTasksDialog.tasks}
      />
    </div>
  );
}

