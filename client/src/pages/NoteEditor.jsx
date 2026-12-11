import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Button,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
  Alert,
  Tooltip,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import AutoFixHighIcon from '@mui/icons-material/AutoFixHigh';
import ChecklistIcon from '@mui/icons-material/Checklist';
import SaveIcon from '@mui/icons-material/Save';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { Bold, Italic, Underline, Strikethrough, Heading1, Heading2 } from 'lucide-react';
import api from '../services/api';
import AiPromptBox from '../components/ai/AiPromptBox';
import { AiResultDialog, AiTasksDialog } from '../components/ai/AiResultDialog';
import { useAi } from '../hooks/useAi';

// ── Color palette (preserved exactly) ────────────────────────────────────────
const colorOptions = [
  { name: 'default', hex: '#1f2937' },
  { name: 'red',     hex: '#7f1d1d' },
  { name: 'blue',    hex: '#1e3a8a' },
  { name: 'green',   hex: '#14532d' },
  { name: 'yellow',  hex: '#713f12' },
];

const colorClasses = {
  default: 'bg-gray-800 text-gray-100',
  red:     'bg-red-900/40 text-red-100',
  blue:    'bg-blue-900/40 text-blue-100',
  green:   'bg-green-900/40 text-green-100',
  yellow:  'bg-yellow-900/40 text-yellow-100',
};

export default function NoteEditor() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [title, setTitle]     = useState('');
  const [content, setContent] = useState('');
  const [color, setColor]     = useState('default');
  const [loading, setLoading] = useState(true);
  const [saveState, setSaveState] = useState('idle');
  const editorRef = useRef(null);
  const initialLoadDone = useRef(false);

  // AI Modal
  const [showAiModal, setShowAiModal] = useState(false);
  const [aiMode, setAiMode]     = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult]   = useState(null);
  const [aiError, setAiError]     = useState('');
  const ai = useAi();

  // Delete confirm dialog
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const fetchNote = async () => {
      try {
        const res = await api.get(`/notes/${id}`);
        if (res.data.success) {
          setTitle(res.data.data.title);
          setContent(res.data.data.content);
          setColor(res.data.data.color || 'default');
          if (editorRef.current && res.data.data.content) {
            editorRef.current.innerHTML = res.data.data.content;
          }
          initialLoadDone.current = true;
        }
      } catch {
        navigate('/notes');
      } finally {
        setLoading(false);
      }
    };
    fetchNote();
  }, [id, navigate]);

  const saveNote = useCallback(async (t, c, col) => {
    setSaveState('saving');
    try {
      await api.put(`/notes/${id}`, { title: t, content: c, color: col });
      setSaveState('saved');
      setTimeout(() => setSaveState('idle'), 2000);
    } catch {
      setSaveState('error');
    }
  }, [id]);

  useEffect(() => {
    if (!initialLoadDone.current) return;
    const delay = setTimeout(() => saveNote(title, content, color), 1500);
    return () => clearTimeout(delay);
  }, [title, content, color, saveNote]);

  const formatDoc = (cmd, value = null) => {
    document.execCommand(cmd, false, value);
    if (editorRef.current) setContent(editorRef.current.innerHTML);
  };

  const handleEditorInput = () => {
    if (editorRef.current) setContent(editorRef.current.innerHTML);
  };

  // Delete
  const handleDeleteConfirm = async () => {
    setDeleting(true);
    try {
      await api.delete(`/notes/${id}`);
      navigate('/notes');
    } catch {
      setDeleting(false);
      setShowDeleteDialog(false);
    }
  };

  const stripHtml = (html) => {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    return doc.body.textContent || '';
  };

  // AI
  const [aiDialog, setAiDialog] = useState({ open: false, mode: null, text: '', tasks: [] });

  const handleAiPrompt = async (prompt) => {
    if (!prompt.trim() || ai.isLoading) return;
    const lower = prompt.toLowerCase();
    const rawText = editorRef.current?.innerText || '';

    if (!rawText.trim() && (lower.includes('summarize') || lower.includes('improve') || lower.includes('task'))) {
      ai.setError("Your note is empty. Please write something first.");
      return;
    }

    try {
      if (lower.includes('task')) {
        const res = await ai.request('extractTasks', { content: rawText });
        if (res && res.tasks) {
          setAiDialog({ open: true, mode: 'tasks', tasks: res.tasks, text: '' });
        }
      } else if (lower.includes('summarize')) {
        const res = await ai.request('summarizeNote', { content: rawText, instruction: prompt });
        if (res && res.summary) {
          setAiDialog({ open: true, mode: 'summarize', text: res.summary, tasks: [] });
        }
      } else if (lower.includes('improve') || lower.includes('rewrite') || lower.includes('professional')) {
        const res = await ai.request('improveWriting', { content: rawText, instruction: prompt });
        if (res && res.improved) {
          setAiDialog({ open: true, mode: 'improve', text: res.improved, tasks: [] });
        }
      } else if (lower.includes('title')) {
        const res = await ai.request('generateTitle', { content: rawText, instruction: prompt });
        if (res && res.title) {
          setAiDialog({ open: true, mode: 'title', text: res.title, tasks: [] });
        }
      } else {
        // Continue writing fallback
        const res = await ai.request('continueWriting', { content: rawText, instruction: prompt });
        if (res && res.continued) {
          setAiDialog({ open: true, mode: 'continue', text: res.continued, tasks: [] });
        }
      }
    } catch (err) {
      // useAi handles setting ai.error
    }
  };

  const handleInsertText = (text) => {
    let newContent = content;
    if (aiDialog.mode === 'summarize') {
      newContent = `<blockquote><strong>AI Summary:</strong><br/>${text.replace(/\n/g, '<br/>')}</blockquote><br/>` + content;
    } else if (aiDialog.mode === 'title') {
      setTitle(text.replace(/["']/g, ''));
      saveNote(text.replace(/["']/g, ''), content, color);
      return;
    } else if (aiDialog.mode === 'improve') {
      newContent = text;
    } else if (aiDialog.mode === 'continue') {
      newContent = content + '<br/>' + text.replace(/\n/g, '<br/>');
    }
    
    setContent(newContent);
    if (editorRef.current) editorRef.current.innerHTML = newContent;
    saveNote(title, newContent, color);
  };

  const handleAddTasks = async (tasksToAdd) => {
    try {
      for (const task of tasksToAdd) {
        await api.post('/tasks', { title: task.title || task, status: 'TODO' });
      }
      alert(`Added ${tasksToAdd.length} tasks successfully!`);
    } catch (err) {
      alert("Failed to add tasks.");
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center p-12">
        <CircularProgress color="primary" size={32} />
      </div>
    );
  }

  const themeClass = colorClasses[color] || colorClasses.default;

  return (
    <div className={`min-h-[calc(100vh-8rem)] rounded-xl border border-gray-700 shadow-xl overflow-hidden transition-colors duration-300 ${themeClass} flex flex-col relative`}>

      {/* Top Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 border-b border-black/20 bg-black/10">
        <div className="flex items-center gap-4">
          <Tooltip title="Back to Notes">
            <IconButton
              aria-label="Back to notes"
              onClick={() => navigate('/notes')}
              size="small"
              sx={{ bgcolor: 'rgba(0,0,0,0.2)', '&:hover': { bgcolor: 'rgba(0,0,0,0.4)' }, color: 'inherit' }}
            >
              <ArrowBackIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <input
            type="text"
            value={title}
            onChange={e => setTitle(e.target.value)}
            className="bg-transparent text-xl md:text-2xl font-bold focus:outline-none w-full md:w-auto placeholder-white/50"
            placeholder="Note Title"
          />
        </div>

        <div className="flex items-center gap-4">
          {/* Color picker — preserved exactly */}
          <div className="flex gap-2 bg-black/20 p-1.5 rounded-lg">
            {colorOptions.map(opt => (
              <Tooltip key={opt.name} title={`Theme: ${opt.name}`}>
                <button
                  aria-label={`Set color theme to ${opt.name}`}
                  onClick={() => setColor(opt.name)}
                  className={`w-6 h-6 rounded-full border-2 transition-transform ${color === opt.name ? 'border-white scale-110' : 'border-transparent hover:scale-110'}`}
                  style={{ backgroundColor: opt.hex }}
                />
              </Tooltip>
            ))}
          </div>

          {/* Save state indicator */}
          <div className="flex items-center gap-2 text-sm text-white/60 min-w-[80px] justify-end">
            {saveState === 'saving' && <span className="flex items-center gap-1"><SaveIcon sx={{ width: 16, height: 16, animation: 'pulse 1s infinite' }} /> Saving...</span>}
            {saveState === 'saved'  && <span className="flex items-center gap-1 text-green-400"><CheckCircleIcon sx={{ width: 16, height: 16 }} /> Saved</span>}
          </div>

          <Tooltip title="Delete note">
            <IconButton
              aria-label="Delete note"
              onClick={() => setShowDeleteDialog(true)}
              size="small"
              sx={{ color: 'error.light', '&:hover': { bgcolor: 'rgba(239,68,68,0.12)' } }}
            >
              <DeleteIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </div>
      </div>

      {/* Formatting & AI Toolbar */}
      <div className="flex flex-wrap items-center justify-between p-2 border-b border-black/20 bg-black/5">
        <div className="flex items-center gap-1 overflow-x-auto">
          {[
            { cmd: 'formatBlock', val: 'H1', icon: <Heading1 className="w-4 h-4" />, label: 'Heading 1' },
            { cmd: 'formatBlock', val: 'H2', icon: <Heading2 className="w-4 h-4" />, label: 'Heading 2' },
          ].map(({ cmd, val, icon, label }) => (
            <Tooltip key={label} title={label}>
              <IconButton aria-label={label} onClick={() => formatDoc(cmd, val)} size="small" sx={{ color: 'inherit', borderRadius: 1 }}>
                {icon}
              </IconButton>
            </Tooltip>
          ))}
          <div className="w-px h-6 bg-black/20 mx-1" />
          {[
            { cmd: 'bold',         icon: <Bold className="w-4 h-4" />,          label: 'Bold' },
            { cmd: 'italic',       icon: <Italic className="w-4 h-4" />,        label: 'Italic' },
            { cmd: 'underline',    icon: <Underline className="w-4 h-4" />,     label: 'Underline' },
            { cmd: 'strikeThrough',icon: <Strikethrough className="w-4 h-4" />, label: 'Strikethrough' },
          ].map(({ cmd, icon, label }) => (
            <Tooltip key={label} title={label}>
              <IconButton aria-label={label} onClick={() => formatDoc(cmd)} size="small" sx={{ color: 'inherit', borderRadius: 1 }}>
                {icon}
              </IconButton>
            </Tooltip>
          ))}
        </div>

        <div className="flex-1 max-w-md ml-4 mt-2 md:mt-0">
          <AiPromptBox 
            onSubmit={handleAiPrompt} 
            isLoading={ai.isLoading} 
            error={ai.error} 
            placeholder="Ask AI to summarize, improve, or extract tasks..." 
          />
        </div>
      </div>

      {/* Editor Content — untouched */}
      <div
        ref={editorRef}
        contentEditable
        role="textbox"
        aria-multiline="true"
        aria-label="Note Content Editor"
        onInput={handleEditorInput}
        className="flex-1 p-6 md:p-8 outline-none prose prose-invert max-w-none text-base md:text-lg overflow-y-auto"
        style={{ minHeight: '400px' }}
      />


      <AiResultDialog 
        open={aiDialog.open && aiDialog.mode !== 'tasks'} 
        onClose={() => setAiDialog({ ...aiDialog, open: false })} 
        onInsert={handleInsertText} 
        resultText={aiDialog.text}
        title={`AI Result: ${aiDialog.mode}`}
      />
      
      <AiTasksDialog
        open={aiDialog.open && aiDialog.mode === 'tasks'}
        onClose={() => setAiDialog({ ...aiDialog, open: false })}
        onAddTasks={handleAddTasks}
        tasks={aiDialog.tasks}
      />

      {/* Delete Confirm Dialog */}
      <Dialog
        open={showDeleteDialog}
        onClose={() => setShowDeleteDialog(false)}
        maxWidth="xs"
        fullWidth
        aria-labelledby="del-note-title"
        aria-describedby="del-note-desc"
      >
        <DialogTitle id="del-note-title">Delete Note?</DialogTitle>
        <DialogContent id="del-note-desc">
          <p className="text-gray-300">This note will be permanently deleted.</p>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowDeleteDialog(false)} color="inherit" disabled={deleting}>Cancel</Button>
          <Button onClick={handleDeleteConfirm} color="error" variant="contained" disabled={deleting}>
            {deleting ? 'Deleting…' : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}





