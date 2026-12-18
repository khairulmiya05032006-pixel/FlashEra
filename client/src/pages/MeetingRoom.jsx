import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import { 
  Mic, MicOff, Video as VideoIcon, VideoOff, PhoneOff, MonitorUp, MonitorX, 
  MessageSquare, X, Users, Settings, Shield, MoreHorizontal, Circle, Check,
  Copy, Volume2, AlertCircle, ArrowRight, ArrowLeft, RefreshCw, Sparkles, ChevronDown 
} from 'lucide-react';
import { Dialog } from '@mui/material';
import { useAuth } from '../context/AuthContext';
import api, { SOCKET_URL } from '../services/api';
import AiPromptBox from '../components/ai/AiPromptBox';
import { AiTasksDialog } from '../components/ai/AiResultDialog';
import { useAi } from '../hooks/useAi';
import { ModalHeader } from '../components/common/ModalComponents';
import FlashEraLogo from '../components/common/FlashEraLogo';

const THEME = {
  canvas: 'var(--color-bg)',
  panel: 'var(--color-surface)',
  card: 'var(--color-surface-elevated)',
  border: 'var(--color-border)',
  accent: 'var(--color-brand)',
  accentHover: 'var(--color-brand-hover)',
  text: 'var(--color-text-primary)',
  muted: 'var(--color-text-muted)'
};

function getCameraErrorMessage(err) {
  if (!err) return 'Camera unavailable';
  if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
    return 'Camera access is blocked. Allow access in your browser settings.';
  }
  if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
    return 'Camera not found. Please connect a camera and try again.';
  }
  if (err.name === 'NotReadableError' || err.name === 'TrackStartError') {
    return 'Camera is being used by another application. Close other apps and try again.';
  }
  if (err.name === 'OverconstrainedError' || err.name === 'ConstraintNotSatisfiedError') {
    return 'Unable to access the selected camera resolution.';
  }
  return 'Camera unavailable. Please check device settings.';
}

function getMicErrorMessage(err) {
  if (!err) return 'Microphone unavailable';
  if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
    return 'Microphone access is blocked. Allow access in your browser settings.';
  }
  if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
    return 'Microphone not found. Please connect a microphone and try again.';
  }
  if (err.name === 'NotReadableError' || err.name === 'TrackStartError') {
    return 'Microphone is being used by another application.';
  }
  return 'Microphone unavailable. Please check device settings.';
}

export default function MeetingRoom() {
  const { roomCode } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [meeting, setMeeting] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  const [hasJoined, setHasJoined] = useState(false);
  const [activePanel, setActivePanel] = useState(null); // 'chat' | 'participants' | null

  // Media states
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [isScreenSharing, setIsScreenSharing] = useState(false);

  // Lobby specific states & device controls
  const [cameraState, setCameraState] = useState('loading'); // 'loading' | 'active' | 'off' | 'unavailable' | 'denied'
  const [micState, setMicState] = useState('active'); // 'active' | 'muted' | 'denied'
  const [cameraErrorMsg, setCameraErrorMsg] = useState('');
  const [micErrorMsg, setMicErrorMsg] = useState('');
  const [localStream, setLocalStream] = useState(null);
  const [devices, setDevices] = useState({ audioInputs: [], videoInputs: [], audioOutputs: [] });
  const [selectedDevices, setSelectedDevices] = useState({ audioInput: '', videoInput: '', audioOutput: '' });
  const [showSettings, setShowSettings] = useState(false);
  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false);
  const [testingSpeaker, setTestingSpeaker] = useState(false);
  const [joining, setJoining] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  
  // Chat & AI
  const [messages, setMessages] = useState([]);
  const [msgInput, setMsgInput] = useState('');
  const messagesEndRef = useRef(null);
  const messagesContainerRef = useRef(null);
  const chatInputRef = useRef(null);

  const scrollToBottom = useCallback((behavior = 'smooth') => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior, block: 'end' });
    } else if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
    }
  }, []);

  useEffect(() => {
    if (activePanel === 'chat') {
      const timer = setTimeout(() => {
        scrollToBottom('smooth');
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [messages, activePanel, scrollToBottom]);

  const ai = useAi();
  const [aiTasksDialog, setAiTasksDialog] = useState({ open: false, tasks: [] });

  const handleAiPrompt = async (prompt) => {
    const lower = prompt.toLowerCase();
    const chatContent = messages.filter(m => !m.system).map(m => `${m.sender}: ${m.text}`).join('\n');
    if (!chatContent) {
      ai.setError('No chat history to analyze.');
      return;
    }
    try {
      if (lower.includes('title')) {
        const res = await ai.request('generateTitle', { content: chatContent });
        if (res && res.title) setMessages(prev => [...prev, { sender: 'AI Assistant', text: `Suggested Title: ${res.title}`, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), system: false }]);
      } else if (lower.includes('task') || lower.includes('action')) {
        const res = await ai.request('meetingActionItems', { content: chatContent });
        if (res && res.tasks) setAiTasksDialog({ open: true, tasks: res.tasks });
      } else {
        ai.setError("Try asking to 'generate title' or 'extract action items'.");
      }
    } catch (err) {}
  };

  const handleAddTasks = async (tasksToAdd) => {
    try {
      for (const task of tasksToAdd) await api.post('/tasks', { title: task.title, status: 'TODO', priority: task.priority });
      setMessages(prev => [...prev, { sender: 'AI Assistant', text: `Extracted ${tasksToAdd.length} action items and saved them to Tasks.`, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), system: false }]);
    } catch (err) { ai.setError("Failed to save tasks."); }
  };

  // WebRTC
  const socketRef = useRef();
  const localVideoRef = useRef();
  const lobbyVideoRef = useRef();
  const peersRef = useRef({});
  const participantNamesRef = useRef({});
  const localStreamRef = useRef();
  const screenStreamRef = useRef();
  const iceServersRef = useRef([]);

  const [remoteStreams, setRemoteStreams] = useState([]);
  const [remoteMediaStates, setRemoteMediaStates] = useState({});

  const attachVideo = useCallback((videoElement, stream) => {
    if (!videoElement) return;

    videoElement.muted = true;
    videoElement.defaultMuted = true;
    videoElement.playsInline = true;
    videoElement.autoplay = true;

    if (videoElement.srcObject !== stream) {
      videoElement.srcObject = stream;
    }

    if (stream && stream.getVideoTracks().length > 0) {
      const playPromise = videoElement.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          if (videoElement.readyState >= 1) {
            videoElement.play().catch(() => {});
          } else {
            videoElement.onloadedmetadata = () => {
              videoElement.play().catch(() => {});
            };
          }
        });
      }
    }
  }, []);

  useEffect(() => {
    let isCancelled = false;

    // Start media capture immediately
    startLocalStream();

    // Fetch ICE servers & validate room in background
    api.get('/meetings/ice-servers')
      .then(res => {
        if (!isCancelled && res.data.success) {
          iceServersRef.current = res.data.data;
        }
      })
      .catch(() => {});

    api.get(`/meetings/validate/${roomCode}`)
      .then(res => {
        if (!isCancelled && res.data.success) {
          setMeeting(res.data.data);
        }
      })
      .catch(async () => {
        if (!isCancelled) {
          try {
            const calRes = await api.get('/calendar');
            if (calRes.data.success) {
              const ev = calRes.data.data.find(e => e.meetingLink && e.meetingLink.includes(roomCode));
              if (ev) setMeeting(ev);
              else setMeeting({ title: 'Instant Meeting' });
            } else {
              setMeeting({ title: 'Instant Meeting' });
            }
          } catch (e) {
            setMeeting({ title: 'Instant Meeting' });
          }
        }
      });

    return () => {
      isCancelled = true;
      cleanup();
    };
  }, [roomCode]);

  // When joining from lobby
  const handleJoinMeeting = () => {
    if (joining) return;
    setJoining(true);
    setHasJoined(true);
    connectSocket();
  };

  const cleanup = () => {
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach(track => {
        try { track.stop(); } catch (e) {}
      });
      localStreamRef.current = null;
    }
    setLocalStream(null);
    if (screenStreamRef.current) {
      screenStreamRef.current.getTracks().forEach(track => {
        try { track.stop(); } catch (e) {}
      });
      screenStreamRef.current = null;
    }
    if (lobbyVideoRef.current) {
      lobbyVideoRef.current.srcObject = null;
    }
    if (localVideoRef.current) {
      localVideoRef.current.srcObject = null;
    }
    Object.values(peersRef.current).forEach(peer => {
      try { peer.close(); } catch (e) {}
    });
    peersRef.current = {};
    if (socketRef.current) {
      try { socketRef.current.disconnect(); } catch (e) {}
      socketRef.current = null;
    }
  };

  const handleConfirmLeave = () => {
    try {
      cleanup();
    } catch (e) {
      console.warn("Cleanup error during leave:", e);
    }
    setShowLeaveConfirm(false);
    navigate('/meetings');
  };

  const enumerateAllDevices = useCallback(async () => {
    try {
      if (!navigator.mediaDevices?.enumerateDevices) return;
      const allDevices = await navigator.mediaDevices.enumerateDevices();
      const audioInputs = allDevices.filter(d => d.kind === 'audioinput');
      const videoInputs = allDevices.filter(d => d.kind === 'videoinput');
      const audioOutputs = allDevices.filter(d => d.kind === 'audiooutput');
      setDevices({ audioInputs, videoInputs, audioOutputs });

      setSelectedDevices(prev => ({
        audioInput: prev.audioInput || audioInputs[0]?.deviceId || '',
        videoInput: prev.videoInput || videoInputs[0]?.deviceId || '',
        audioOutput: prev.audioOutput || audioOutputs[0]?.deviceId || '',
      }));
    } catch (e) {
      console.warn("Device enumeration failed:", e);
    }
  }, []);

  // Listen to device additions or removals dynamically
  useEffect(() => {
    if (navigator.mediaDevices?.addEventListener) {
      const handleDevChange = () => {
        enumerateAllDevices();
      };
      navigator.mediaDevices.addEventListener('devicechange', handleDevChange);
      return () => {
        navigator.mediaDevices.removeEventListener('devicechange', handleDevChange);
      };
    }
  }, [enumerateAllDevices]);

  const startLocalStream = async (audioDeviceId = null, videoDeviceId = null) => {
    setCameraState('loading');
    setCameraErrorMsg('');
    setMicErrorMsg('');

    // Stop existing tracks if switching devices
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach(track => {
        try { track.stop(); } catch (e) {}
      });
      localStreamRef.current = null;
    }

    const audioConstraints = audioDeviceId ? { deviceId: { exact: audioDeviceId } } : true;
    const videoConstraints = videoDeviceId 
      ? { deviceId: { exact: videoDeviceId }, width: { ideal: 1280 }, height: { ideal: 720 } }
      : { width: { ideal: 1280 }, height: { ideal: 720 } };

    let stream = null;
    let camStatus = 'active';
    let microphoneStatus = 'active';

    try {
      // 1. Try video + audio
      stream = await navigator.mediaDevices.getUserMedia({ video: videoConstraints, audio: audioConstraints });
      camStatus = isVideoOff ? 'off' : 'active';
      microphoneStatus = isMuted ? 'muted' : 'active';
    } catch (err1) {
      console.warn("Full media access failed, trying audio only:", err1);
      const isDenied1 = err1.name === 'NotAllowedError' || err1.name === 'PermissionDeniedError';
      setCameraErrorMsg(getCameraErrorMessage(err1));

      try {
        // 2. Try audio only
        stream = await navigator.mediaDevices.getUserMedia({ audio: audioConstraints });
        camStatus = isDenied1 ? 'denied' : 'unavailable';
        setIsVideoOff(true);
        microphoneStatus = isMuted ? 'muted' : 'active';
      } catch (err2) {
        console.warn("Audio only failed, trying video only:", err2);
        setMicErrorMsg(getMicErrorMessage(err2));
        try {
          // 3. Try video only
          stream = await navigator.mediaDevices.getUserMedia({ video: videoConstraints });
          camStatus = isVideoOff ? 'off' : 'active';
          microphoneStatus = (err2.name === 'NotAllowedError' || err2.name === 'PermissionDeniedError') ? 'denied' : 'unavailable';
          setIsMuted(true);
        } catch (err3) {
          console.warn("Both video and audio failed:", err3);
          stream = new MediaStream();
          camStatus = (isDenied1 || err3.name === 'NotAllowedError' || err3.name === 'PermissionDeniedError') ? 'denied' : 'unavailable';
          microphoneStatus = (err2.name === 'NotAllowedError' || err3.name === 'NotAllowedError' || err2.name === 'PermissionDeniedError') ? 'denied' : 'unavailable';
          setIsVideoOff(true);
          setIsMuted(true);
        }
      }
    }

    localStreamRef.current = stream;
    setLocalStream(stream);
    setCameraState(camStatus);
    setMicState(microphoneStatus);

    if (stream) {
      const audioTrack = stream.getAudioTracks()[0];
      if (audioTrack) audioTrack.enabled = !isMuted;
      const videoTrack = stream.getVideoTracks()[0];
      if (videoTrack) videoTrack.enabled = !isVideoOff;
    }

    if (lobbyVideoRef.current && stream) {
      attachVideo(lobbyVideoRef.current, stream);
    }
    if (localVideoRef.current && stream) {
      attachVideo(localVideoRef.current, stream);
    }

    await enumerateAllDevices();
    setLoading(false);
  };

  // Keep references to videos synced when rendering changes between lobby and room
  useEffect(() => {
    if (hasJoined && localVideoRef.current && localStream) {
      const activeStream = isScreenSharing && screenStreamRef.current ? screenStreamRef.current : localStream;
      attachVideo(localVideoRef.current, activeStream);
    }
  }, [hasJoined, localStream, isVideoOff, isScreenSharing, attachVideo]);

  useEffect(() => {
    if (!hasJoined && lobbyVideoRef.current && localStream) {
      if (cameraState === 'active' && !isVideoOff) {
        attachVideo(lobbyVideoRef.current, localStream);
      }
    }
  }, [hasJoined, localStream, cameraState, isVideoOff, attachVideo]);

  // Seamless Microphone Switching (does not touch or interrupt camera)
  const handleMicrophoneChange = async (deviceId) => {
    setSelectedDevices(prev => ({ ...prev, audioInput: deviceId }));
    if (!deviceId) return;
    try {
      const audioConstraints = { deviceId: { exact: deviceId } };
      const newStream = await navigator.mediaDevices.getUserMedia({ audio: audioConstraints });
      const newAudioTrack = newStream.getAudioTracks()[0];
      if (newAudioTrack) {
        newAudioTrack.enabled = !isMuted;

        const prevTrack = localStreamRef.current?.getAudioTracks()[0];
        if (prevTrack) {
          try { prevTrack.stop(); } catch (e) {}
          if (localStreamRef.current) localStreamRef.current.removeTrack(prevTrack);
        }

        if (!localStreamRef.current) localStreamRef.current = new MediaStream();
        localStreamRef.current.addTrack(newAudioTrack);
        setLocalStream(localStreamRef.current);

        // Update in-call peer senders if connected
        Object.values(peersRef.current).forEach(pc => {
          if (pc && pc.getSenders) {
            const sender = pc.getSenders().find(s => s.track && s.track.kind === 'audio');
            if (sender) sender.replaceTrack(newAudioTrack).catch(err => console.warn('replaceTrack audio error:', err));
            else if (localStreamRef.current) pc.addTrack(newAudioTrack, localStreamRef.current);
          }
        });

        setMicState(isMuted ? 'muted' : 'active');
      }
    } catch (err) {
      console.warn("Microphone switch error:", err);
      const isDenied = err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError';
      setMicState(isDenied ? 'denied' : 'unavailable');
      setMicErrorMsg(getMicErrorMessage(err));
    }
  };

  // Seamless Camera Switching (does not touch or interrupt microphone)
  const handleCameraChange = async (deviceId) => {
    setSelectedDevices(prev => ({ ...prev, videoInput: deviceId }));
    if (!deviceId) return;
    try {
      setCameraState('loading');
      setCameraErrorMsg('');
      const videoConstraints = {
        deviceId: { exact: deviceId },
        width: { ideal: 1280 },
        height: { ideal: 720 },
      };
      const newStream = await navigator.mediaDevices.getUserMedia({ video: videoConstraints });
      const newVideoTrack = newStream.getVideoTracks()[0];
      if (newVideoTrack) {
        newVideoTrack.enabled = !isVideoOff;

        const prevTrack = localStreamRef.current?.getVideoTracks()[0];
        if (prevTrack) {
          try { prevTrack.stop(); } catch (e) {}
          if (localStreamRef.current) localStreamRef.current.removeTrack(prevTrack);
        }

        if (!localStreamRef.current) localStreamRef.current = new MediaStream();
        localStreamRef.current.addTrack(newVideoTrack);
        setLocalStream(localStreamRef.current);

        if (lobbyVideoRef.current) {
          attachVideo(lobbyVideoRef.current, localStreamRef.current);
        }
        if (localVideoRef.current) {
          attachVideo(localVideoRef.current, localStreamRef.current);
        }

        // Update in-call peer senders if connected
        Object.values(peersRef.current).forEach(pc => {
          if (pc && pc.getSenders) {
            const sender = pc.getSenders().find(s => s.track && s.track.kind === 'video');
            if (sender) sender.replaceTrack(newVideoTrack).catch(err => console.warn('replaceTrack video error:', err));
            else if (localStreamRef.current) pc.addTrack(newVideoTrack, localStreamRef.current);
          }
        });

        setCameraState(isVideoOff ? 'off' : 'active');
      }
    } catch (err) {
      console.warn("Camera switch error:", err);
      const isDenied = err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError';
      setCameraState(isDenied ? 'denied' : 'unavailable');
      setCameraErrorMsg(getCameraErrorMessage(err));
    }
  };

  // Speaker Switching (routes audio output where supported)
  const handleSpeakerChange = async (deviceId) => {
    setSelectedDevices(prev => ({ ...prev, audioOutput: deviceId }));
    if (!deviceId) return;
    try {
      if (lobbyVideoRef.current && typeof lobbyVideoRef.current.setSinkId === 'function') {
        await lobbyVideoRef.current.setSinkId(deviceId);
      }
      if (localVideoRef.current && typeof localVideoRef.current.setSinkId === 'function') {
        await localVideoRef.current.setSinkId(deviceId);
      }
    } catch (err) {
      console.warn("Speaker setSinkId error:", err);
    }
  };

  const handleDeviceChange = (type, deviceId) => {
    if (type === 'audioInput') handleMicrophoneChange(deviceId);
    else if (type === 'videoInput') handleCameraChange(deviceId);
    else if (type === 'audioOutput') handleSpeakerChange(deviceId);
  };

  // Speaker Test Tone using Web Audio API
  const testSpeakerSound = async () => {
    if (testingSpeaker) return;
    setTestingSpeaker(true);
    try {
      const AudioCtxClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtxClass) {
        setTestingSpeaker(false);
        return;
      }
      const audioCtx = new AudioCtxClass();
      if (selectedDevices.audioOutput && typeof audioCtx.setSinkId === 'function') {
        try {
          await audioCtx.setSinkId(selectedDevices.audioOutput);
        } catch (e) {
          console.warn('AudioContext setSinkId failed:', e);
        }
      }

      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);

      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, now); // C5
      osc.frequency.setValueAtTime(659.25, now + 0.14); // E5
      osc.frequency.setValueAtTime(783.99, now + 0.28); // G5

      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.18, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.52);

      osc.start(now);
      osc.stop(now + 0.55);

      setTimeout(() => {
        try { audioCtx.close(); } catch (e) {}
        setTestingSpeaker(false);
      }, 650);
    } catch (e) {
      console.warn('Speaker test error:', e);
      setTestingSpeaker(false);
    }
  };

  const connectSocket = () => {
    if (socketRef.current) return;
    socketRef.current = io(SOCKET_URL, {
      path: '/socket.io',
      transports: ['polling', 'websocket'],
      withCredentials: true,
    });

    socketRef.current.emit('join-room', roomCode, { id: user?.id || user?._id, name: user?.name || 'Participant' });
    
    setTimeout(() => {
      if (socketRef.current) {
        socketRef.current.emit('media-state', roomCode, { isVideoOff, isMuted });
      }
    }, 1000);

    socketRef.current.on('connect_error', (err) => {
      console.warn('Socket connect error:', err);
    });

    socketRef.current.on('meeting-error', (msg) => {
      console.error('Meeting socket error:', msg);
      setError(msg || 'Failed to join meeting.');
    });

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
      addMessage({ system: true, text: `${profile?.name || 'Unknown'} joined.` });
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
      if (pc.candidateQueue) {
        for (const cand of pc.candidateQueue) await pc.addIceCandidate(new RTCIceCandidate(cand)).catch(console.error);
        pc.candidateQueue = [];
      }
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      if (socketRef.current) {
        socketRef.current.emit('answer', socketId, answer);
      }
    });

    socketRef.current.on('answer', async (socketId, answer) => {
      const pc = peersRef.current[socketId];
      if (pc) {
        await pc.setRemoteDescription(new RTCSessionDescription(answer));
        if (pc.candidateQueue) {
          for (const cand of pc.candidateQueue) await pc.addIceCandidate(new RTCIceCandidate(cand)).catch(console.error);
          pc.candidateQueue = [];
        }
      }
    });

    socketRef.current.on('ice-candidate', (socketId, candidate) => {
      const pc = peersRef.current[socketId];
      if (pc) {
        if (!pc.remoteDescription) {
          if (!pc.candidateQueue) pc.candidateQueue = [];
          pc.candidateQueue.push(candidate);
        } else {
          pc.addIceCandidate(new RTCIceCandidate(candidate)).catch(console.error);
        }
      } else {
        if (!peersRef.current.pendingCandidates) peersRef.current.pendingCandidates = {};
        if (!peersRef.current.pendingCandidates[socketId]) peersRef.current.pendingCandidates[socketId] = [];
        peersRef.current.pendingCandidates[socketId].push(candidate);
      }
    });

    socketRef.current.on('media-state', (socketId, state) => setRemoteMediaStates(prev => ({ ...prev, [socketId]: state })));
    socketRef.current.on('chat-message', (socketId, message) => {
      if (socketRef.current && socketId === socketRef.current.id) return;
      addMessage(message);
    });
  };

  const createPeerConnection = (socketId, isInitiator) => {
    if (peersRef.current[socketId]) return peersRef.current[socketId];
    const pc = new RTCPeerConnection({ iceServers: iceServersRef.current });
    peersRef.current[socketId] = pc;

    if (peersRef.current.pendingCandidates?.[socketId]) {
      pc.candidateQueue = [...peersRef.current.pendingCandidates[socketId]];
      delete peersRef.current.pendingCandidates[socketId];
    }

    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach(track => pc.addTrack(track, localStreamRef.current));
    }

    pc.onicecandidate = (event) => {
      if (event.candidate && socketRef.current) {
        socketRef.current.emit('ice-candidate', socketId, event.candidate);
      }
    };

    pc.ontrack = (event) => {
      setRemoteStreams(prev => {
        if (prev.find(s => s.socketId === socketId)) return prev;
        return [...prev, { socketId, name: participantNamesRef.current[socketId], stream: event.streams[0] }];
      });
    };

    if (isInitiator) {
      const initOffer = async () => {
        try {
          const offer = await pc.createOffer();
          await pc.setLocalDescription(offer);
          if (socketRef.current) {
            socketRef.current.emit('offer', socketId, offer);
          }
        } catch (err) {
          console.warn('initOffer error:', err);
        }
      };
      initOffer();
    }
    return pc;
  };

  const toggleMute = () => {
    if (micState === 'denied') {
      startLocalStream(selectedDevices.audioInput, selectedDevices.videoInput);
      return;
    }
    if (localStreamRef.current) {
      const audioTrack = localStreamRef.current.getAudioTracks()[0];
      if (audioTrack) {
        const nextState = !audioTrack.enabled;
        audioTrack.enabled = nextState;
        const isNowMuted = !nextState;
        setIsMuted(isNowMuted);
        setMicState(isNowMuted ? 'muted' : 'active');
        if (socketRef.current) socketRef.current.emit('media-state', roomCode, { isVideoOff, isMuted: isNowMuted });
      } else {
        setIsMuted(false);
        setMicState('active');
        startLocalStream(selectedDevices.audioInput, selectedDevices.videoInput);
      }
    } else {
      startLocalStream(selectedDevices.audioInput, selectedDevices.videoInput);
    }
  };

  const toggleVideo = () => {
    if (cameraState === 'denied' || cameraState === 'unavailable') {
      startLocalStream(selectedDevices.audioInput, selectedDevices.videoInput);
      return;
    }
    if (localStreamRef.current) {
      const videoTrack = localStreamRef.current.getVideoTracks()[0];
      if (videoTrack) {
        const nextState = !videoTrack.enabled;
        videoTrack.enabled = nextState;
        const isNowVideoOff = !nextState;
        setIsVideoOff(isNowVideoOff);
        setCameraState(isNowVideoOff ? 'off' : 'active');
        if (nextState && lobbyVideoRef.current) {
          attachVideo(lobbyVideoRef.current, localStreamRef.current);
        }
        if (socketRef.current) socketRef.current.emit('media-state', roomCode, { isVideoOff: isNowVideoOff, isMuted });
      } else {
        setIsVideoOff(false);
        setCameraState('active');
        startLocalStream(selectedDevices.audioInput, selectedDevices.videoInput);
      }
    } else {
      setIsVideoOff(false);
      setCameraState('active');
      startLocalStream(selectedDevices.audioInput, selectedDevices.videoInput);
    }
  };

  const toggleScreenShare = async () => {
    if (!isScreenSharing) {
      try {
        const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
        screenStreamRef.current = screenStream;
        const videoTrack = screenStream.getVideoTracks()[0];
        
        Object.values(peersRef.current).forEach(pc => {
          const sender = pc.getSenders().find(s => s.track.kind === 'video');
          if (sender) sender.replaceTrack(videoTrack);
        });

        if (localVideoRef.current) localVideoRef.current.srcObject = screenStream;
        videoTrack.onended = stopScreenShare;

        setIsScreenSharing(true);
        if (socketRef.current) socketRef.current.emit('screen-share-state', roomCode, true);
      } catch (err) {}
    } else {
      stopScreenShare();
    }
  };

  const stopScreenShare = () => {
    if (screenStreamRef.current) screenStreamRef.current.getTracks().forEach(t => t.stop());
    const videoTrack = localStreamRef.current?.getVideoTracks()[0];
    Object.values(peersRef.current).forEach(pc => {
      const sender = pc.getSenders().find(s => s.track?.kind === 'video');
      if (sender && videoTrack) sender.replaceTrack(videoTrack);
    });

    if (localVideoRef.current) localVideoRef.current.srcObject = localStreamRef.current;
    setIsScreenSharing(false);
    if (socketRef.current) socketRef.current.emit('screen-share-state', roomCode, false);
  };

  const leaveRoom = () => {
    cleanup();
    navigate('/meetings');
  };

  const addMessage = useCallback((msg) => {
    if (!msg) return;
    setMessages(prev => {
      // Deduplicate by explicit message ID
      if (msg.id && prev.some(m => m.id === msg.id)) {
        return prev;
      }
      // Deduplicate by identical text and sender within 2.5 seconds
      const now = Date.now();
      const msgTime = msg._timestamp || now;
      const isDupe = prev.some(m =>
        m.text === msg.text &&
        (m.sender === msg.sender || (m.senderId && m.senderId === msg.senderId)) &&
        Math.abs((m._timestamp || now) - msgTime) < 2500
      );
      if (isDupe) return prev;

      return [...prev, { ...msg, _timestamp: msgTime }];
    });
  }, []);

  const sendChatMessage = (e) => {
    e.preventDefault();
    if (!msgInput.trim()) return;
    const text = msgInput.trim();
    const msgId = `msg-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    const msg = {
      id: msgId,
      text,
      senderId: user?.id || user?._id,
      sender: user?.name || 'You',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      _timestamp: Date.now()
    };
    if (socketRef.current) socketRef.current.emit('chat-message', roomCode, msg);
    addMessage(msg); // Optimistic local update
    setMsgInput('');
    setTimeout(() => {
      chatInputRef.current?.focus();
      scrollToBottom('smooth');
    }, 30);
  };

  // --- Rendering ---


  if (error) {
    return (
      <div style={{ position: 'fixed', inset: 0, zIndex: 9999, background: THEME.canvas, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: THEME.text }}>
        <div style={{ background: THEME.panel, padding: 48, borderRadius: 24, border: `1px solid ${THEME.border}`, textAlign: 'center', maxWidth: 400 }}>
          <PhoneOff size={48} color={THEME.muted} style={{ margin: '0 auto 24px auto' }} />
          <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 12 }}>Connection Failed</h2>
          <p style={{ color: THEME.muted, marginBottom: 24 }}>{error}</p>
          <button onClick={() => navigate('/meetings')} style={{ padding: '12px 24px', background: THEME.card, color: THEME.text, border: `1px solid ${THEME.border}`, borderRadius: 12, cursor: 'pointer', fontWeight: 600 }}>Back to Meetings</button>
        </div>
      </div>
    );
  }

  // --- LOBBY STATE ---
  if (!hasJoined) {
    const userInitial = user?.name ? user.name.charAt(0).toUpperCase() : 'U';
    const userName = user?.name || 'You';

    // Device status labels and colors for Device Settings & checklist
    let micStatusLabel = 'Working';
    let micStatusColor = '#16A34A';
    if (micState === 'denied') {
      micStatusLabel = 'Blocked';
      micStatusColor = '#DC2626';
    } else if (devices.audioInputs.length === 0) {
      micStatusLabel = 'Not available';
      micStatusColor = 'var(--color-text-muted)';
    } else if (isMuted) {
      micStatusLabel = 'Muted';
      micStatusColor = 'var(--color-text-muted)';
    }

    let camStatusLabel = 'Working';
    let camStatusColor = '#16A34A';
    if (cameraState === 'denied') {
      camStatusLabel = 'Blocked';
      camStatusColor = '#DC2626';
    } else if (devices.videoInputs.length === 0 || cameraState === 'unavailable') {
      camStatusLabel = 'Not available';
      camStatusColor = 'var(--color-text-muted)';
    } else if (isVideoOff || cameraState === 'off') {
      camStatusLabel = 'Off';
      camStatusColor = 'var(--color-text-muted)';
    } else if (cameraState === 'loading') {
      camStatusLabel = 'Starting...';
      camStatusColor = 'var(--color-brand)';
    }

    let speakerStatusLabel = 'Available';
    let speakerStatusColor = '#16A34A';
    if (testingSpeaker) {
      speakerStatusLabel = 'Playing tone';
      speakerStatusColor = 'var(--color-brand)';
    } else if (devices.audioOutputs.length === 0 && typeof HTMLMediaElement !== 'undefined' && 'setSinkId' in HTMLMediaElement.prototype) {
      speakerStatusLabel = 'Not available';
      speakerStatusColor = 'var(--color-text-muted)';
    }

    return (
      <div style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        background: 'var(--color-bg)',
        display: 'flex',
        flexDirection: 'column',
        color: 'var(--color-text-primary)',
        overflowY: 'auto',
      }}>
        <style>{`
          @keyframes previewSpin { to { transform: rotate(360deg); } }
          
          .leave-lobby-text-mobile {
            display: none;
          }
          @media (max-width: 640px) {
            .leave-lobby-text-desktop {
              display: none;
            }
            .leave-lobby-text-mobile {
              display: inline;
            }
          }
          .leave-lobby-cta {
            display: inline-flex;
            align-items: center;
            gap: 7px;
            padding: 7px 16px;
            border-radius: 8px;
            background: var(--color-brand) !important;
            border: 1px solid transparent !important;
            color: #FFFFFF !important;
            font-size: 13px;
            font-weight: 600;
            cursor: pointer;
            flex-shrink: 0;
            transition: all 0.15s ease;
            box-shadow: 0 1px 3px rgba(232, 80, 2, 0.25);
          }
          .leave-lobby-cta:hover {
            background: #D94700 !important;
            box-shadow: 0 2px 6px rgba(232, 80, 2, 0.35);
          }
          .leave-lobby-cta:active {
            background: #C73E00 !important;
            transform: translateY(1px);
          }
          .leave-lobby-cta:focus-visible {
            outline: none;
            box-shadow: 0 0 0 3px rgba(232, 80, 2, 0.35);
          }
          .leave-lobby-cta svg {
            color: #FFFFFF !important;
            stroke: #FFFFFF !important;
          }

          .device-select {
            transition: all 0.15s ease;
          }
          .device-select:hover {
            background: var(--color-surface-hover) !important;
            border-color: var(--color-border-strong) !important;
          }
          .device-select:focus-visible {
            border-color: var(--color-brand) !important;
            box-shadow: 0 0 0 3px rgba(232, 80, 2, 0.16) !important;
          }
          .device-select option {
            background: var(--color-surface) !important;
            color: var(--color-text-primary) !important;
          }

          .device-settings-btn:focus-visible {
            outline: none;
            box-shadow: 0 0 0 3px rgba(232, 80, 2, 0.16);
          }
        `}</style>

        {/* Top Header */}
        <header style={{
          height: 56,
          padding: '0 24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderBottom: '1px solid var(--color-border)',
          background: 'var(--color-surface)',
          flexShrink: 0,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
            <FlashEraLogo size={26} />
            <span style={{ fontSize: 16, fontWeight: 700, color: 'var(--color-text-primary)', letterSpacing: '-0.02em', flexShrink: 0 }}>
              FlashEra
            </span>
            <span style={{ color: 'var(--color-text-muted)', fontSize: 14 }}>/</span>
            <span style={{ fontSize: 14, fontWeight: 500, color: 'var(--color-text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {meeting?.title || 'Instant Meeting'}
            </span>
          </div>

          <button
            type="button"
            onClick={handleConfirmLeave}
            aria-label="Leave meeting lobby"
            className="leave-lobby-cta"
          >
            <ArrowLeft size={15} color="#FFFFFF" style={{ flexShrink: 0 }} />
            <span className="leave-lobby-text-desktop">Leave Lobby</span>
            <span className="leave-lobby-text-mobile">Leave</span>
          </button>
        </header>

        {/* Main Lobby Workspace */}
        <div style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '32px 24px',
        }}>
          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 40,
            alignItems: 'center',
            justifyContent: 'center',
            maxWidth: 1080,
            width: '100%',
          }}>
            {/* Left Column: Video Preview + Media Controls */}
            <div style={{
              flex: '1.2',
              minWidth: 320,
              maxWidth: 580,
              width: '100%',
              display: 'flex',
              flexDirection: 'column',
              gap: 16,
            }}>
              {/* MeetingPreview Card */}
              <div style={{
                width: '100%',
                aspectRatio: '16/9',
                background: 'var(--color-surface)',
                border: '1px solid var(--color-border)',
                borderRadius: '24px',
                overflow: 'hidden',
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 8px 24px rgba(0,0,0,0.06)',
              }}>
                {/* 1. Camera Active Feed */}
                <video
                  ref={el => {
                    lobbyVideoRef.current = el;
                    if (el && localStream) {
                      attachVideo(el, localStream);
                    }
                  }}
                  autoPlay
                  muted
                  playsInline
                  onLoadedMetadata={e => {
                    e.target.muted = true;
                    e.target.play().catch(() => {});
                  }}
                  onCanPlay={e => {
                    e.target.muted = true;
                    e.target.play().catch(() => {});
                  }}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    transform: 'scaleX(-1)',
                    display: (cameraState === 'active' && !isVideoOff) ? 'block' : 'none',
                  }}
                />

                {/* 2. Loading State */}
                {cameraState === 'loading' && (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
                    <div style={{
                      width: 36,
                      height: 36,
                      border: '3px solid var(--color-border)',
                      borderTopColor: 'var(--color-brand)',
                      borderRadius: '50%',
                      animation: 'previewSpin 1s linear infinite'
                    }} />
                    <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--color-text-secondary)' }}>
                      Preparing camera...
                    </span>
                  </div>
                )}

                {/* 3. Permission Denied State */}
                {cameraState === 'denied' && (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, padding: 24, textAlign: 'center', maxWidth: 320 }}>
                    <div style={{ width: 48, height: 48, borderRadius: 16, background: 'var(--color-error-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-error)' }}>
                      <Shield size={24} />
                    </div>
                    <span style={{ fontSize: 15, fontWeight: 700, color: 'var(--color-text-primary)' }}>
                      Camera access is blocked
                    </span>
                    <span style={{ fontSize: 12, color: 'var(--color-text-muted)', lineHeight: 1.4 }}>
                      {cameraErrorMsg || 'Allow camera access in your browser address bar to use video.'}
                    </span>
                    <button
                      type="button"
                      onClick={() => startLocalStream(selectedDevices.audioInput, selectedDevices.videoInput)}
                      style={{
                        marginTop: 4,
                        padding: '6px 14px',
                        borderRadius: 8,
                        border: '1px solid var(--color-border)',
                        background: 'var(--color-surface)',
                        color: 'var(--color-text-primary)',
                        fontSize: 12,
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      Try Again
                    </button>
                  </div>
                )}

                {/* 4. Unavailable State */}
                {cameraState === 'unavailable' && (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, padding: 24, textAlign: 'center', maxWidth: 320 }}>
                    <div style={{ width: 48, height: 48, borderRadius: 16, background: 'var(--color-surface-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-muted)' }}>
                      <VideoOff size={24} />
                    </div>
                    <span style={{ fontSize: 15, fontWeight: 700, color: 'var(--color-text-primary)' }}>
                      Camera unavailable
                    </span>
                    <span style={{ fontSize: 12, color: 'var(--color-text-muted)', lineHeight: 1.4 }}>
                      {cameraErrorMsg || 'Check your camera connection or choose another device in settings.'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowSettings(true)}
                      style={{
                        marginTop: 4,
                        padding: '6px 14px',
                        borderRadius: 8,
                        border: '1px solid var(--color-border)',
                        background: 'var(--color-surface)',
                        color: 'var(--color-text-primary)',
                        fontSize: 12,
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      Open Device Settings
                    </button>
                  </div>
                )}

                {/* 5. Camera Off State */}
                {(cameraState === 'off' || isVideoOff) && cameraState !== 'loading' && cameraState !== 'denied' && cameraState !== 'unavailable' && (
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12 }}>
                    {user?.avatar ? (
                      <img
                        src={user.avatar}
                        alt={userName}
                        style={{ width: 84, height: 84, borderRadius: '50%', objectFit: 'cover', border: '3px solid var(--color-surface-secondary)' }}
                      />
                    ) : (
                      <div style={{
                        width: 84,
                        height: 84,
                        borderRadius: '50%',
                        background: 'var(--color-brand-soft)',
                        color: 'var(--color-brand)',
                        fontSize: 32,
                        fontWeight: 700,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        border: '2px solid rgba(232, 80, 2, 0.2)',
                        boxShadow: '0 4px 14px rgba(232, 80, 2, 0.1)',
                      }}>
                        {userInitial}
                      </div>
                    )}
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
                      <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--color-text-primary)' }}>
                        Camera is off
                      </span>
                      <span style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>
                        Your video will be hidden when you join
                      </span>
                    </div>
                  </div>
                )}

                {/* Subtle Overlays when video is active */}
                {cameraState === 'active' && !isVideoOff && (
                  <>
                    <div style={{
                      position: 'absolute',
                      bottom: 16,
                      left: 16,
                      padding: '5px 12px',
                      borderRadius: 8,
                      background: 'rgba(29, 29, 27, 0.75)',
                      backdropFilter: 'blur(8px)',
                      color: '#FFFFFF',
                      fontSize: 12,
                      fontWeight: 600,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                    }}>
                      <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#22C55E' }} />
                      <span>{userName}</span>
                    </div>

                    <div style={{
                      position: 'absolute',
                      bottom: 16,
                      right: 16,
                      padding: '5px 12px',
                      borderRadius: 8,
                      background: isMuted ? 'rgba(239, 68, 68, 0.85)' : 'rgba(29, 29, 27, 0.75)',
                      backdropFilter: 'blur(8px)',
                      color: '#FFFFFF',
                      fontSize: 12,
                      fontWeight: 600,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                    }}>
                      {isMuted ? <MicOff size={13} /> : <Mic size={13} />}
                      <span>{isMuted ? 'Muted' : 'Mic on'}</span>
                    </div>
                  </>
                )}
              </div>

              {/* Media Controls Row */}
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 14,
                marginTop: 4,
              }}>
                {/* Microphone Button */}
                <button
                  type="button"
                  onClick={toggleMute}
                  aria-label={isMuted ? "Turn microphone on" : "Turn microphone off"}
                  title={isMuted ? "Turn microphone on" : "Turn microphone off"}
                  style={{
                    height: 46,
                    padding: '0 20px',
                    borderRadius: 24,
                    background: isMuted ? 'var(--color-error-soft)' : 'var(--color-surface)',
                    border: `1px solid ${isMuted ? 'rgba(239, 68, 68, 0.3)' : 'var(--color-border-strong)'}`,
                    color: isMuted ? 'var(--color-error)' : 'var(--color-text-primary)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    cursor: 'pointer',
                    fontSize: 13,
                    fontWeight: 600,
                    boxShadow: 'var(--shadow-sm)',
                    transition: 'all 0.15s ease',
                  }}
                  onMouseEnter={e => {
                    if (!isMuted) e.currentTarget.style.background = 'var(--color-surface-hover)';
                  }}
                  onMouseLeave={e => {
                    if (!isMuted) e.currentTarget.style.background = 'var(--color-surface)';
                  }}
                >
                  {isMuted ? <MicOff size={18} /> : <Mic size={18} />}
                  <span>{isMuted ? 'Muted' : 'Mic on'}</span>
                </button>

                {/* Camera Button */}
                <button
                  type="button"
                  onClick={toggleVideo}
                  aria-label={isVideoOff ? "Turn camera on" : "Turn camera off"}
                  title={isVideoOff ? "Turn camera on" : "Turn camera off"}
                  style={{
                    height: 46,
                    padding: '0 20px',
                    borderRadius: 24,
                    background: isVideoOff ? 'var(--color-error-soft)' : 'var(--color-surface)',
                    border: `1px solid ${isVideoOff ? 'rgba(239, 68, 68, 0.3)' : 'var(--color-border-strong)'}`,
                    color: isVideoOff ? 'var(--color-error)' : 'var(--color-text-primary)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    cursor: 'pointer',
                    fontSize: 13,
                    fontWeight: 600,
                    boxShadow: 'var(--shadow-sm)',
                    transition: 'all 0.15s ease',
                  }}
                  onMouseEnter={e => {
                    if (!isVideoOff) e.currentTarget.style.background = 'var(--color-surface-hover)';
                  }}
                  onMouseLeave={e => {
                    if (!isVideoOff) e.currentTarget.style.background = 'var(--color-surface)';
                  }}
                >
                  {isVideoOff ? <VideoOff size={18} /> : <VideoIcon size={18} />}
                  <span>{isVideoOff ? 'Camera off' : 'Camera on'}</span>
                </button>

                {/* Device Settings Button */}
                <button
                  type="button"
                  onClick={() => setShowSettings(!showSettings)}
                  aria-label="Device settings"
                  title="Device settings"
                  className="device-settings-btn"
                  style={{
                    width: 46,
                    height: 46,
                    borderRadius: '50%',
                    background: showSettings ? 'var(--color-brand-soft)' : 'var(--color-surface)',
                    border: `1px solid ${showSettings ? 'var(--color-brand)' : 'var(--color-border-strong)'}`,
                    color: showSettings ? 'var(--color-brand)' : 'var(--color-text-secondary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    boxShadow: 'var(--shadow-sm)',
                    transition: 'all 0.15s ease',
                  }}
                  onMouseEnter={e => {
                    if (!showSettings) {
                      e.currentTarget.style.background = 'var(--color-surface-hover)';
                      e.currentTarget.style.color = 'var(--color-text-primary)';
                    }
                  }}
                  onMouseLeave={e => {
                    if (!showSettings) {
                      e.currentTarget.style.background = 'var(--color-surface)';
                      e.currentTarget.style.color = 'var(--color-text-secondary)';
                    }
                  }}
                >
                  <Settings size={18} />
                </button>
              </div>
            </div>

            {/* Right Column: Meeting Information + Join Action */}
            <div style={{
              width: '100%',
              maxWidth: 380,
              background: 'var(--color-surface)',
              border: '1px solid var(--color-border)',
              borderRadius: '24px',
              padding: '32px 28px',
              boxShadow: '0 8px 24px rgba(0,0,0,0.06)',
              display: 'flex',
              flexDirection: 'column',
              gap: 20,
            }}>
              {/* Meeting Header */}
              <div>
                <div style={{
                  fontSize: 11,
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                  color: 'var(--color-brand)',
                  marginBottom: 6,
                }}>
                  {meeting?.category || 'Meeting Lobby'}
                </div>
                <h1 style={{
                  fontSize: 22,
                  fontWeight: 700,
                  color: 'var(--color-text-primary)',
                  letterSpacing: '-0.02em',
                  margin: '0 0 10px 0',
                  lineHeight: 1.25,
                }}>
                  {meeting?.title || 'Instant Meeting'}
                </h1>
                
                {/* Meeting ID pill with copy button */}
                <div style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '4px 10px',
                  borderRadius: 6,
                  background: 'var(--color-surface-secondary)',
                  border: '1px solid var(--color-border)',
                  fontSize: 12,
                  fontFamily: 'monospace',
                  color: 'var(--color-text-secondary)',
                }}>
                  <span>ID: {roomCode}</span>
                  <button
                    type="button"
                    title="Copy meeting link"
                    onClick={() => {
                      navigator.clipboard.writeText(`${window.location.origin}/meetings/${roomCode}`);
                      setCopiedLink(true);
                      setTimeout(() => setCopiedLink(false), 2000);
                    }}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: copiedLink ? 'var(--color-brand)' : 'var(--color-text-muted)',
                      cursor: 'pointer',
                      padding: 0,
                      display: 'flex',
                      alignItems: 'center',
                    }}
                  >
                    {copiedLink ? <Check size={12} color="var(--color-brand)" strokeWidth={2.5} /> : <Copy size={12} />}
                  </button>
                  {copiedLink && (
                    <span style={{ fontSize: 11, color: 'var(--color-brand)', fontWeight: 600 }}>Copied!</span>
                  )}
                </div>
              </div>

              {/* Ready to join? + Participants info */}
              <div style={{
                paddingTop: 14,
                borderTop: '1px solid var(--color-border)',
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
              }}>
                <h2 style={{ fontSize: 16, fontWeight: 700, color: 'var(--color-text-primary)', margin: 0 }}>
                  Ready to join?
                </h2>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--color-text-secondary)' }}>
                  <Users size={15} style={{ color: 'var(--color-text-muted)', flexShrink: 0 }} />
                  <span>
                    {meeting?.participants?.length
                      ? `${meeting.participants.length} participant${meeting.participants.length > 1 ? 's' : ''} in the meeting`
                      : 'No one else is in the meeting yet.'}
                  </span>
                </div>
              </div>

              {/* Device Status Checklist */}
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
                padding: '12px 14px',
                borderRadius: 14,
                background: 'var(--color-surface-secondary)',
                border: '1px solid var(--color-border)',
              }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Device Status
                </div>
                
                {/* Mic row */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 13 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--color-text-primary)', fontWeight: 500 }}>
                    {isMuted ? <MicOff size={15} color="var(--color-error)" /> : <Mic size={15} color="var(--color-brand)" />}
                    <span>Microphone</span>
                  </div>
                  <span style={{
                    fontSize: 12,
                    fontWeight: 600,
                    color: isMuted ? 'var(--color-error)' : '#16A34A',
                    background: isMuted ? 'var(--color-error-soft)' : 'rgba(22, 163, 74, 0.1)',
                    padding: '2px 8px',
                    borderRadius: 6,
                  }}>
                    {isMuted ? 'Muted' : 'Active'}
                  </span>
                </div>

                {/* Camera row */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 13 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--color-text-primary)', fontWeight: 500 }}>
                    {isVideoOff ? <VideoOff size={15} color="var(--color-text-muted)" /> : <VideoIcon size={15} color="var(--color-brand)" />}
                    <span>Camera</span>
                  </div>
                  <span style={{
                    fontSize: 12,
                    fontWeight: 600,
                    color: isVideoOff ? 'var(--color-text-muted)' : '#16A34A',
                    background: isVideoOff ? 'var(--color-surface)' : 'rgba(22, 163, 74, 0.1)',
                    padding: '2px 8px',
                    borderRadius: 6,
                  }}>
                    {isVideoOff ? 'Off' : 'Active'}
                  </span>
                </div>
              </div>

              {/* Join Button */}
              <button
                type="button"
                onClick={handleJoinMeeting}
                disabled={joining}
                style={{
                  width: '100%',
                  height: 48,
                  borderRadius: 12,
                  background: 'var(--color-brand)',
                  color: '#FFFFFF',
                  fontSize: 15,
                  fontWeight: 700,
                  border: 'none',
                  cursor: joining ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 10,
                  boxShadow: 'var(--shadow-md)',
                  transition: 'all 0.15s ease',
                  opacity: joining ? 0.7 : 1,
                }}
                onMouseEnter={e => {
                  if (!joining) e.currentTarget.style.background = 'var(--color-brand-hover)';
                }}
                onMouseLeave={e => {
                  if (!joining) e.currentTarget.style.background = 'var(--color-brand)';
                }}
              >
                {joining ? (
                  <>
                    <div style={{ width: 18, height: 18, border: '2px solid rgba(255,255,255,0.4)', borderTopColor: '#FFFFFF', borderRadius: '50%', animation: 'previewSpin 1s linear infinite' }} />
                    <span>Joining...</span>
                  </>
                ) : (
                  <>
                    <VideoIcon size={18} />
                    <span>Join Meeting</span>
                  </>
                )}
              </button>

              <span style={{ fontSize: 12, color: 'var(--color-text-muted)', textAlign: 'center', marginTop: -6 }}>
                You can toggle audio and video anytime in the call.
              </span>
            </div>
          </div>
        </div>

        {/* Leave Lobby Confirmation Dialog */}
        <Dialog
          open={showLeaveConfirm}
          onClose={() => setShowLeaveConfirm(false)}
          maxWidth="xs"
          fullWidth
          sx={{ zIndex: 10001 }}
          PaperProps={{
            sx: {
              bgcolor: 'var(--color-surface)',
              backgroundImage: 'none',
              border: '1px solid var(--color-border)',
              borderRadius: '20px',
              boxShadow: 'var(--shadow-xl)',
              p: 0,
              overflow: 'hidden',
              m: 2,
            }
          }}
        >
          <div style={{ padding: '24px 24px 20px 24px', display: 'flex', alignItems: 'flex-start', gap: 14 }}>
            <div style={{
              width: 42,
              height: 42,
              borderRadius: 12,
              background: 'var(--color-error-soft)',
              color: 'var(--color-error)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}>
              <AlertCircle size={22} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <h3 style={{ fontSize: 17, fontWeight: 700, color: 'var(--color-text-primary)', margin: 0 }}>
                Leave meeting lobby?
              </h3>
              <p style={{ fontSize: 13, color: 'var(--color-text-secondary)', margin: 0, lineHeight: 1.45 }}>
                Your current microphone and camera settings will not be saved.
              </p>
            </div>
          </div>

          <div style={{
            padding: '14px 24px',
            borderTop: '1px solid var(--color-border)',
            background: 'var(--color-surface-secondary)',
            display: 'flex',
            justifyContent: 'flex-end',
            gap: 10,
          }}>
            <button
              type="button"
              onClick={() => setShowLeaveConfirm(false)}
              style={{
                padding: '9px 18px',
                borderRadius: 10,
                background: 'var(--color-surface)',
                border: '1px solid var(--color-border)',
                color: 'var(--color-text-primary)',
                fontSize: 13,
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
              onMouseEnter={e => e.currentTarget.style.background = 'var(--color-surface-hover)'}
              onMouseLeave={e => e.currentTarget.style.background = 'var(--color-surface)'}
            >
              Stay
            </button>
            <button
              type="button"
              onClick={handleConfirmLeave}
              style={{
                padding: '9px 18px',
                borderRadius: 10,
                background: 'var(--color-brand)',
                border: 'none',
                color: '#FFFFFF',
                fontSize: 13,
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
              onMouseEnter={e => e.currentTarget.style.background = '#D94700'}
              onMouseLeave={e => e.currentTarget.style.background = 'var(--color-brand)'}
            >
              Leave Lobby
            </button>
          </div>
        </Dialog>

        {/* Device Settings Dialog */}
        <Dialog
          open={showSettings}
          onClose={() => setShowSettings(false)}
          maxWidth="sm"
          fullWidth
          sx={{ zIndex: 10001 }}
          PaperProps={{
            sx: {
              bgcolor: 'var(--color-surface)',
              backgroundImage: 'none',
              border: '1px solid var(--color-border)',
              borderRadius: { xs: '16px', sm: '20px' },
              boxShadow: 'var(--shadow-xl)',
              overflow: 'hidden',
              m: { xs: 2, sm: 4 },
              maxHeight: { xs: 'calc(100% - 32px)', sm: 'calc(100% - 64px)' },
            }
          }}
        >
          <ModalHeader
            icon={Settings}
            title="Device Settings"
            onClose={() => setShowSettings(false)}
          />

          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 20,
            padding: '20px 24px',
            maxHeight: 'calc(80vh - 120px)',
            overflowY: 'auto',
          }}>
            {/* Permission Denied Alert Banner */}
            {(micState === 'denied' || cameraState === 'denied') && (
              <div style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 10,
                padding: '12px 14px',
                borderRadius: 12,
                background: 'var(--color-error-soft)',
                border: '1px solid rgba(198, 40, 40, 0.25)',
                color: 'var(--color-error)',
                fontSize: 12.5,
                lineHeight: 1.45,
              }}>
                <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
                <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                  {micState === 'denied' && (
                    <span>Microphone access is blocked. Allow access in your browser settings.</span>
                  )}
                  {cameraState === 'denied' && (
                    <span>Camera access is blocked. Allow access in your browser settings.</span>
                  )}
                </div>
              </div>
            )}

            {/* 1. Microphone Control */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-text-primary)', display: 'flex', alignItems: 'center', gap: 7 }}>
                  <Mic size={15} style={{ color: 'var(--color-brand)' }} />
                  <span>Microphone</span>
                </label>
                {isMuted && (
                  <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--color-error)', background: 'var(--color-error-soft)', padding: '1px 6px', borderRadius: 4 }}>
                    Muted
                  </span>
                )}
              </div>
              <div style={{ position: 'relative', width: '100%' }}>
                <select
                  value={selectedDevices.audioInput}
                  onChange={e => handleMicrophoneChange(e.target.value)}
                  aria-label="Select microphone device"
                  className="device-select"
                  style={{
                    width: '100%',
                    height: 44,
                    padding: '0 38px 0 14px',
                    borderRadius: 10,
                    background: 'var(--color-surface-secondary)',
                    border: '1px solid var(--color-border)',
                    color: 'var(--color-text-primary)',
                    fontSize: 13,
                    fontWeight: 500,
                    outline: 'none',
                    cursor: 'pointer',
                    appearance: 'none',
                    WebkitAppearance: 'none',
                    MozAppearance: 'none',
                  }}
                >
                  {devices.audioInputs.length === 0 ? (
                    <option value="" disabled>No microphone available</option>
                  ) : (
                    devices.audioInputs.map((d, idx) => (
                      <option key={d.deviceId || idx} value={d.deviceId}>
                        {d.label || `Microphone ${idx + 1}`}
                      </option>
                    ))
                  )}
                </select>
                <ChevronDown size={16} style={{ position: 'absolute', right: 12, top: 14, pointerEvents: 'none', color: 'var(--color-text-muted)' }} />
              </div>
            </div>

            {/* 2. Camera Control */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-text-primary)', display: 'flex', alignItems: 'center', gap: 7 }}>
                  <VideoIcon size={15} style={{ color: 'var(--color-brand)' }} />
                  <span>Camera</span>
                </label>
                {isVideoOff && (
                  <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--color-text-muted)', background: 'var(--color-surface-secondary)', padding: '1px 6px', borderRadius: 4 }}>
                    Off
                  </span>
                )}
              </div>
              <div style={{ position: 'relative', width: '100%' }}>
                <select
                  value={selectedDevices.videoInput}
                  onChange={e => handleCameraChange(e.target.value)}
                  aria-label="Select camera device"
                  className="device-select"
                  style={{
                    width: '100%',
                    height: 44,
                    padding: '0 38px 0 14px',
                    borderRadius: 10,
                    background: 'var(--color-surface-secondary)',
                    border: '1px solid var(--color-border)',
                    color: 'var(--color-text-primary)',
                    fontSize: 13,
                    fontWeight: 500,
                    outline: 'none',
                    cursor: 'pointer',
                    appearance: 'none',
                    WebkitAppearance: 'none',
                    MozAppearance: 'none',
                  }}
                >
                  {devices.videoInputs.length === 0 ? (
                    <option value="" disabled>No camera available</option>
                  ) : (
                    devices.videoInputs.map((d, idx) => (
                      <option key={d.deviceId || idx} value={d.deviceId}>
                        {d.label || `Camera ${idx + 1}`}
                      </option>
                    ))
                  )}
                </select>
                <ChevronDown size={16} style={{ position: 'absolute', right: 12, top: 14, pointerEvents: 'none', color: 'var(--color-text-muted)' }} />
              </div>
            </div>

            {/* 3. Speaker Control */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <label style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-text-primary)', display: 'flex', alignItems: 'center', gap: 7 }}>
                  <Volume2 size={15} style={{ color: 'var(--color-brand)' }} />
                  <span>Speaker</span>
                </label>
                <button
                  type="button"
                  onClick={testSpeakerSound}
                  disabled={testingSpeaker}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 5,
                    padding: '3px 10px',
                    borderRadius: 6,
                    background: 'var(--color-surface-secondary)',
                    border: '1px solid var(--color-border)',
                    color: testingSpeaker ? 'var(--color-brand)' : 'var(--color-text-secondary)',
                    fontSize: 11,
                    fontWeight: 600,
                    cursor: testingSpeaker ? 'wait' : 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                  onMouseEnter={e => {
                    if (!testingSpeaker) {
                      e.currentTarget.style.background = 'var(--color-surface-hover)';
                      e.currentTarget.style.color = 'var(--color-text-primary)';
                    }
                  }}
                  onMouseLeave={e => {
                    if (!testingSpeaker) {
                      e.currentTarget.style.background = 'var(--color-surface-secondary)';
                      e.currentTarget.style.color = 'var(--color-text-secondary)';
                    }
                  }}
                >
                  <Volume2 size={12} color={testingSpeaker ? 'var(--color-brand)' : 'currentColor'} />
                  <span>{testingSpeaker ? 'Playing Tone...' : 'Test Speaker'}</span>
                </button>
              </div>
              <div style={{ position: 'relative', width: '100%' }}>
                <select
                  value={selectedDevices.audioOutput}
                  onChange={e => handleSpeakerChange(e.target.value)}
                  aria-label="Select speaker device"
                  className="device-select"
                  style={{
                    width: '100%',
                    height: 44,
                    padding: '0 38px 0 14px',
                    borderRadius: 10,
                    background: 'var(--color-surface-secondary)',
                    border: '1px solid var(--color-border)',
                    color: 'var(--color-text-primary)',
                    fontSize: 13,
                    fontWeight: 500,
                    outline: 'none',
                    cursor: 'pointer',
                    appearance: 'none',
                    WebkitAppearance: 'none',
                    MozAppearance: 'none',
                  }}
                >
                  {devices.audioOutputs.length === 0 ? (
                    <option value="">
                      {typeof HTMLMediaElement !== 'undefined' && 'setSinkId' in HTMLMediaElement.prototype
                        ? 'No speaker available'
                        : 'Default System Speaker'}
                    </option>
                  ) : (
                    devices.audioOutputs.map((d, idx) => (
                      <option key={d.deviceId || idx} value={d.deviceId}>
                        {d.label || `Speaker ${idx + 1}`}
                      </option>
                    ))
                  )}
                </select>
                <ChevronDown size={16} style={{ position: 'absolute', right: 12, top: 14, pointerEvents: 'none', color: 'var(--color-text-muted)' }} />
              </div>
            </div>

            {/* 4. Test Device Functionality / Device Status Section */}
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 10,
              padding: '14px 16px',
              borderRadius: 14,
              background: 'var(--color-surface-secondary)',
              border: '1px solid var(--color-border)',
            }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--color-text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Device Status
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
                {/* Microphone status */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <span style={{ fontSize: 12, color: 'var(--color-text-secondary)', fontWeight: 500 }}>
                    Microphone
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 600 }}>
                    <span style={{
                      width: 7,
                      height: 7,
                      borderRadius: '50%',
                      background: micStatusColor,
                      flexShrink: 0
                    }} />
                    <span style={{ color: micStatusColor }}>{micStatusLabel}</span>
                  </div>
                </div>

                {/* Camera status */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <span style={{ fontSize: 12, color: 'var(--color-text-secondary)', fontWeight: 500 }}>
                    Camera
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 600 }}>
                    <span style={{
                      width: 7,
                      height: 7,
                      borderRadius: '50%',
                      background: camStatusColor,
                      flexShrink: 0
                    }} />
                    <span style={{ color: camStatusColor }}>{camStatusLabel}</span>
                  </div>
                </div>

                {/* Speaker status */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <span style={{ fontSize: 12, color: 'var(--color-text-secondary)', fontWeight: 500 }}>
                    Speaker
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 600 }}>
                    <span style={{
                      width: 7,
                      height: 7,
                      borderRadius: '50%',
                      background: speakerStatusColor,
                      flexShrink: 0
                    }} />
                    <span style={{ color: speakerStatusColor }}>{speakerStatusLabel}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Footer with Close button */}
          <div style={{
            padding: '14px 24px',
            borderTop: '1px solid var(--color-border)',
            background: 'var(--color-surface-secondary)',
            display: 'flex',
            justifyContent: 'flex-end',
          }}>
            <button
              type="button"
              onClick={() => setShowSettings(false)}
              style={{
                padding: '8px 20px',
                borderRadius: 10,
                background: 'var(--color-brand)',
                color: '#FFFFFF',
                border: 'none',
                fontSize: 13,
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.15s ease',
                boxShadow: 'var(--shadow-sm)',
              }}
              onMouseEnter={e => e.currentTarget.style.background = 'var(--color-brand-hover)'}
              onMouseLeave={e => e.currentTarget.style.background = 'var(--color-brand)'}
            >
              Close
            </button>
          </div>
        </Dialog>
      </div>
    );
  }

  // --- ACTIVE MEETING STATE ---
  const totalVideos = 1 + remoteStreams.length;
  let gridStyle = { display: 'grid', gap: 16, height: '100%' };
  if (totalVideos === 1) gridStyle.gridTemplateColumns = '1fr';
  else if (totalVideos === 2) gridStyle.gridTemplateColumns = '1fr 1fr';
  else if (totalVideos <= 4) gridStyle.gridTemplateColumns = '1fr 1fr';
  else gridStyle.gridTemplateColumns = 'repeat(3, 1fr)';

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 9999, background: THEME.canvas, display: 'flex', flexDirection: 'column', color: THEME.text, overflow: 'hidden' }}>
      
      {/* Top Header */}
      <div style={{ height: 60, padding: '0 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: `1px solid ${THEME.border}`, background: THEME.panel }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
           <FlashEraLogo size={26} />
           <span style={{ fontSize: 16, fontWeight: 600 }}>FlashEra</span>
           <span style={{ color: THEME.border }}>|</span>
           <span style={{ color: THEME.muted, fontSize: 15 }}>{meeting?.title || 'Meeting Room'}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
           <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: THEME.card, padding: '4px 12px', borderRadius: 20, border: `1px solid ${THEME.border}`, fontSize: 12, fontWeight: 600 }}>
             <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#10B981', boxShadow: '0 0 10px #10B981' }} /> Live
           </div>
           <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: THEME.muted, fontSize: 14 }}>
             <Users size={16} /> {totalVideos}
           </div>
        </div>
      </div>

      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        {/* Main Video Grid */}
        <div style={{ flex: 1, padding: 24, overflowY: 'auto' }}>
           <div style={gridStyle}>
              {/* Local Video */}
              <div style={{ background: THEME.panel, borderRadius: 16, overflow: 'hidden', border: `1px solid ${THEME.border}`, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                 <video ref={localVideoRef} autoPlay muted playsInline style={{ width: '100%', height: '100%', objectFit: 'cover', transform: isScreenSharing ? 'none' : 'scaleX(-1)', display: isVideoOff ? 'none' : 'block' }} />
                 {isVideoOff && (
                    <div style={{ width: 80, height: 80, borderRadius: '50%', background: THEME.card, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, fontWeight: 700, color: THEME.muted }}>
                      {user?.name?.charAt(0).toUpperCase()}
                    </div>
                 )}
                 <div style={{ position: 'absolute', bottom: 16, left: 16, color: '#FFFFFF', background: 'rgba(0,0,0,0.6)', padding: '6px 12px', borderRadius: 8, fontSize: 13, fontWeight: 500, backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', gap: 8 }}>
                    You {isMuted && <MicOff size={14} color="#EF4444" />}
                 </div>
              </div>

              {/* Remote Videos */}
              {remoteStreams.map((rs, idx) => {
                const state = remoteMediaStates[rs.socketId] || {};
                const displayName = rs.name || `Participant ${idx + 1}`;
                return (
                  <div key={rs.socketId} style={{ background: THEME.panel, borderRadius: 16, overflow: 'hidden', border: `1px solid ${THEME.border}`, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                     <video
                       ref={el => {
                         if (el) {
                           if (el.srcObject !== rs.stream) el.srcObject = rs.stream;
                           el.playsInline = true;
                           el.autoplay = true;
                           const p = el.play();
                           if (p !== undefined) {
                             p.catch(() => {
                               el.onloadedmetadata = () => { el.play().catch(() => {}); };
                             });
                           }
                         }
                       }}
                       autoPlay
                       playsInline
                       style={{
                         width: '100%',
                         height: '100%',
                         objectFit: 'cover',
                         opacity: state.isVideoOff ? 0 : 1,
                         pointerEvents: state.isVideoOff ? 'none' : 'auto',
                       }}
                     />
                     {state.isVideoOff && (
                        <div style={{ position: 'absolute', width: 80, height: 80, borderRadius: '50%', background: THEME.card, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, fontWeight: 700, color: THEME.muted, border: `1px solid ${THEME.border}` }}>
                          {displayName.charAt(0).toUpperCase()}
                        </div>
                     )}
                     <div style={{ position: 'absolute', bottom: 16, left: 16, color: '#FFFFFF', background: 'rgba(0,0,0,0.6)', padding: '6px 12px', borderRadius: 8, fontSize: 13, fontWeight: 500, backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', gap: 8 }}>
                        {displayName} {state.isMuted && <MicOff size={14} color="#EF4444" />}
                     </div>
                  </div>
                );
              })}
           </div>
        </div>

        {/* Right Panels (Chat / Participants) */}
        {activePanel && (
          <div style={{ width: 360, background: THEME.panel, borderLeft: `1px solid ${THEME.border}`, display: 'flex', flexDirection: 'column' }}>
            <div style={{ padding: '20px 24px', borderBottom: `1px solid ${THEME.border}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ fontSize: 16, fontWeight: 600 }}>{activePanel === 'chat' ? 'Meeting Chat' : 'Participants'}</div>
              <button onClick={() => setActivePanel(null)} style={{ background: 'transparent', border: 'none', color: THEME.muted, cursor: 'pointer' }}><X size={20} /></button>
            </div>
            
            {activePanel === 'chat' && (
              <>
                <div
                  ref={messagesContainerRef}
                  className="flashera-calendar-scroll"
                  style={{
                    flex: 1,
                    overflowY: 'auto',
                    padding: '20px 20px 14px 20px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 14,
                    minHeight: 0,
                    scrollBehavior: 'smooth',
                  }}
                >
                  {messages.map((msg, i) => {
                    const isOwn = (msg.senderId && (msg.senderId === user?.id || msg.senderId === user?._id)) ||
                                  msg.sender === user?.name ||
                                  msg.sender === 'You';
                    return msg.system ? (
                      <div key={msg.id || i} style={{ textAlign: 'center', fontSize: 12, color: THEME.muted, margin: '6px 0' }}>
                        {msg.text}
                      </div>
                    ) : (
                      <div
                        key={msg.id || i}
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: isOwn ? 'flex-end' : 'flex-start',
                          maxWidth: '100%',
                        }}
                      >
                        <div style={{ fontSize: 11, color: THEME.muted, marginBottom: 4 }}>
                          {isOwn ? 'You' : msg.sender} • {msg.time}
                        </div>
                        <div style={{
                          padding: '10px 14px',
                          borderRadius: 12,
                          fontSize: 13,
                          lineHeight: 1.45,
                          wordBreak: 'break-word',
                          maxWidth: '85%',
                          background: isOwn ? THEME.accent : THEME.card,
                          color: isOwn ? '#FFFFFF' : THEME.text,
                          border: isOwn ? 'none' : `1px solid ${THEME.border}`,
                          borderTopRightRadius: isOwn ? 2 : 12,
                          borderTopLeftRadius: isOwn ? 12 : 2,
                          boxShadow: 'var(--shadow-sm)',
                        }}>
                          {msg.text}
                        </div>
                      </div>
                    );
                  })}
                  <div ref={messagesEndRef} style={{ height: 4, flexShrink: 0 }} />
                </div>
                <div style={{ padding: 16, borderTop: `1px solid ${THEME.border}`, background: THEME.card }}>
                  <AiPromptBox onSubmit={handleAiPrompt} isLoading={ai.isLoading} error={ai.error} placeholder="Ask AI for title or action items..." />
                  <form onSubmit={sendChatMessage} style={{ display: 'flex', gap: 12, marginTop: 12 }}>
                    <input
                      ref={chatInputRef}
                      type="text"
                      placeholder="Type a message..."
                      value={msgInput}
                      onChange={(e) => setMsgInput(e.target.value)}
                      style={{
                        flex: 1,
                        background: THEME.panel,
                        border: `1px solid ${THEME.border}`,
                        borderRadius: 8,
                        padding: '10px 16px',
                        color: THEME.text,
                        fontSize: 14,
                        outline: 'none'
                      }}
                    />
                    <button
                      type="submit"
                      disabled={!msgInput.trim()}
                      style={{
                        padding: '0 16px',
                        background: THEME.accent,
                        border: 'none',
                        borderRadius: 8,
                        color: '#FFFFFF',
                        fontWeight: 600,
                        cursor: msgInput.trim() ? 'pointer' : 'default',
                        opacity: msgInput.trim() ? 1 : 0.6,
                        transition: 'opacity 0.15s ease',
                      }}
                    >
                      Send
                    </button>
                  </form>
                </div>
              </>
            )}

            {activePanel === 'participants' && (
              <div style={{ flex: 1, overflowY: 'auto', padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>
                 <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: THEME.card, padding: 16, borderRadius: 12, border: `1px solid ${THEME.border}` }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      {user?.avatar ? (
                        <img src={user.avatar} alt="You" style={{ width: 36, height: 36, borderRadius: '50%', objectFit: 'cover' }} />
                      ) : (
                        <div style={{ width: 36, height: 36, borderRadius: '50%', background: THEME.panel, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 700 }}>{(user?.name || 'U').charAt(0)}</div>
                      )}
                      <div style={{ fontSize: 14, fontWeight: 500 }}>You (Host)</div>
                    </div>
                    <div style={{ display: 'flex', gap: 8, color: THEME.muted }}>
                      {isMuted ? <MicOff size={16} color="#EF4444" /> : <Mic size={16} />}
                      {isVideoOff ? <VideoOff size={16} color="#EF4444" /> : <VideoIcon size={16} />}
                    </div>
                 </div>
                 {remoteStreams.map(rs => {
                   const state = remoteMediaStates[rs.socketId] || {};
                   return (
                     <div key={rs.socketId} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: THEME.card, padding: 16, borderRadius: 12, border: `1px solid ${THEME.border}` }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          <div style={{ width: 36, height: 36, borderRadius: '50%', background: THEME.panel, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 700 }}>{(rs.name || '?').charAt(0)}</div>
                          <div style={{ fontSize: 14, fontWeight: 500 }}>{rs.name || 'Participant'}</div>
                        </div>
                        <div style={{ display: 'flex', gap: 8, color: THEME.muted }}>
                          {state.isMuted ? <MicOff size={16} color="#EF4444" /> : <Mic size={16} />}
                          {state.isVideoOff ? <VideoOff size={16} color="#EF4444" /> : <VideoIcon size={16} />}
                        </div>
                     </div>
                   );
                 })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bottom Toolbar */}
      <div style={{ height: 80, background: THEME.panel, borderTop: `1px solid ${THEME.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, padding: '0 24px' }}>
         <div style={{ display: 'flex', gap: 8 }}>
            <button style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, background: 'transparent', border: 'none', color: THEME.muted, padding: '8px 12px', cursor: 'not-allowed' }}>
              <Shield size={20} /> <span style={{ fontSize: 11 }}>Security</span>
            </button>
            <button onClick={toggleScreenShare} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, background: 'transparent', border: 'none', color: isScreenSharing ? THEME.accent : THEME.text, padding: '8px 12px', cursor: 'pointer' }}>
              <MonitorUp size={20} /> <span style={{ fontSize: 11 }}>Share screen</span>
            </button>
            <button onClick={toggleVideo} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, background: 'transparent', border: 'none', color: isVideoOff ? '#EF4444' : THEME.text, padding: '8px 12px', cursor: 'pointer' }}>
              {isVideoOff ? <VideoOff size={20} /> : <VideoIcon size={20} />} <span style={{ fontSize: 11 }}>{isVideoOff ? 'Start video' : 'Stop video'}</span>
            </button>
            <button onClick={toggleMute} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, background: 'transparent', border: 'none', color: isMuted ? '#EF4444' : THEME.text, padding: '8px 12px', cursor: 'pointer' }}>
              {isMuted ? <MicOff size={20} /> : <Mic size={20} />} <span style={{ fontSize: 11 }}>{isMuted ? 'Unmute' : 'Mute'}</span>
            </button>
         </div>
         
         <div style={{ margin: '0 24px' }}>
            <button onClick={leaveRoom} style={{ background: '#EF4444', color: '#FFF', border: 'none', borderRadius: '50%', width: 56, height: 56, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 4px 12px rgba(239, 68, 68, 0.4)' }}>
               <PhoneOff size={24} />
            </button>
         </div>

         <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={() => setActivePanel(activePanel === 'chat' ? null : 'chat')} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, background: 'transparent', border: 'none', color: activePanel === 'chat' ? THEME.accent : THEME.text, padding: '8px 12px', cursor: 'pointer' }}>
              <MessageSquare size={20} /> <span style={{ fontSize: 11 }}>Chat</span>
            </button>
            <button style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, background: 'transparent', border: 'none', color: THEME.muted, padding: '8px 12px', cursor: 'not-allowed' }}>
              <Circle size={20} /> <span style={{ fontSize: 11 }}>Record</span>
            </button>
            <button onClick={() => setActivePanel(activePanel === 'participants' ? null : 'participants')} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, background: 'transparent', border: 'none', color: activePanel === 'participants' ? THEME.accent : THEME.text, padding: '8px 12px', cursor: 'pointer', position: 'relative' }}>
              <Users size={20} /> <span style={{ fontSize: 11 }}>Participants</span>
              <div style={{ position: 'absolute', top: 4, right: 12, background: THEME.card, border: `1px solid ${THEME.border}`, fontSize: 9, fontWeight: 700, padding: '2px 4px', borderRadius: 10 }}>{totalVideos}</div>
            </button>
            <button style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, background: 'transparent', border: 'none', color: THEME.muted, padding: '8px 12px', cursor: 'not-allowed' }}>
              <MoreHorizontal size={20} /> <span style={{ fontSize: 11 }}>More</span>
            </button>
         </div>
      </div>

      <AiTasksDialog
        open={aiTasksDialog.open}
        onClose={() => setAiTasksDialog({ ...aiTasksDialog, open: false })}
        onAddTasks={handleAddTasks}
        tasks={aiTasksDialog.tasks}
      />
    </div>
  );
}



