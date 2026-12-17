import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Button,
  IconButton,
  Tooltip,
  Divider,
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Snackbar,
  Alert
} from '@mui/material';
import UndoIcon from '@mui/icons-material/Undo';
import RedoIcon from '@mui/icons-material/Redo';
import FormatBoldIcon from '@mui/icons-material/FormatBold';
import FormatItalicIcon from '@mui/icons-material/FormatItalic';
import FormatUnderlinedIcon from '@mui/icons-material/FormatUnderlined';
import StrikethroughSIcon from '@mui/icons-material/StrikethroughS';
import FormatListBulletedIcon from '@mui/icons-material/FormatListBulleted';
import FormatListNumberedIcon from '@mui/icons-material/FormatListNumbered';
import FormatQuoteIcon from '@mui/icons-material/FormatQuote';
import CodeIcon from '@mui/icons-material/Code';
import FormatAlignLeftIcon from '@mui/icons-material/FormatAlignLeft';
import FormatAlignCenterIcon from '@mui/icons-material/FormatAlignCenter';
import FormatAlignRightIcon from '@mui/icons-material/FormatAlignRight';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import PlaylistAddCheckIcon from '@mui/icons-material/PlaylistAddCheck';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import AutorenewIcon from '@mui/icons-material/Autorenew';
import SaveIcon from '@mui/icons-material/Save';

import api from '../services/api';
import AiPromptBox from '../components/ai/AiPromptBox';
import { AiResultDialog, AiTasksDialog } from '../components/ai/AiResultDialog';
import { useAi } from '../hooks/useAi';
import { getNoteTheme } from '../utils/noteThemes';
import NoteThemePicker from '../components/notes/NoteThemePicker';

export default function NoteEditor() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [color, setColor] = useState('MIDNIGHT_INDIGO');
  const [colorType, setColorType] = useState('PRESET');
  const [tags, setTags] = useState([]);
  const [isPinned, setIsPinned] = useState(false);
  const [isArchived, setIsArchived] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saveState, setSaveState] = useState('idle'); // 'idle' | 'saving' | 'saved' | 'error'
  const [isDirty, setIsDirty] = useState(false);

  const editorRef = useRef(null);
  const initialLoadDone = useRef(false);

  // Theme Picker modal
  const [showThemePicker, setShowThemePicker] = useState(false);

  // Delete modal
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // AI Integration
  const [aiDialog, setAiDialog] = useState({ open: false, mode: null, text: '', tasks: [] });
  const ai = useAi();

  // Snackbar notifications
  const [snack, setSnack] = useState({ open: false, message: '', severity: 'success' });
  const showSnack = (message, severity = 'success') => setSnack({ open: true, message, severity });

  // Load Note
  useEffect(() => {
    const fetchNote = async () => {
      try {
        const res = await api.get(`/notes/${id}`);
        if (res.data.success) {
          const note = res.data.data;
          setTitle(note.title || '');
          setContent(note.content || '');
          setColor(note.color || 'MIDNIGHT_INDIGO');
          setColorType(note.colorType || 'PRESET');
          setTags(note.tags || []);
          setIsPinned(Boolean(note.isPinned));
          setIsArchived(Boolean(note.isArchived));

          if (editorRef.current && note.content) {
            editorRef.current.innerHTML = note.content;
          }
          initialLoadDone.current = true;
          setIsDirty(false);
        }
      } catch {
        navigate('/notes');
      } finally {
        setLoading(false);
      }
    };
    fetchNote();
  }, [id, navigate]);

  // Manual Save Function — Notes save ONLY when user clicks Save button (or Ctrl+S)
  const handleSave = useCallback(async () => {
    if (saveState === 'saving') return;
    setSaveState('saving');
    try {
      const currentContent = editorRef.current ? editorRef.current.innerHTML : content;
      const payload = {
        title,
        content: currentContent,
        color,
        colorType,
        tags,
        isPinned,
        isArchived
      };

      await api.put(`/notes/${id}`, payload);
      setSaveState('saved');
      setIsDirty(false);
      showSnack('Note saved successfully!');
      setTimeout(() => setSaveState('idle'), 2500);
    } catch {
      setSaveState('error');
      showSnack('Failed to save note. Please try again.', 'error');
    }
  }, [id, title, content, color, colorType, tags, isPinned, isArchived, saveState]);

  // Support Ctrl+S / Cmd+S shortcut for manual saving
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        handleSave();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleSave]);

  // Rich Text Formatting Commands (execCommand logic preserved)
  const formatDoc = (cmd, value = null) => {
    document.execCommand(cmd, false, value);
    if (editorRef.current) {
      setContent(editorRef.current.innerHTML);
      setIsDirty(true);
    }
  };

  const handleEditorInput = () => {
    if (editorRef.current) {
      setContent(editorRef.current.innerHTML);
      setIsDirty(true);
    }
  };

  // Delete Note
  const handleDeleteConfirm = async () => {
    setDeleting(true);
    try {
      await api.delete(`/notes/${id}`);
      navigate('/notes');
    } catch {
      setDeleting(false);
      setShowDeleteDialog(false);
      showSnack('Failed to delete note', 'error');
    }
  };

  // Convert Note Content to Tasks
  const handleConvertToTask = async () => {
    const rawText = editorRef.current?.innerText || '';
    if (!rawText.trim()) {
      showSnack('Note is empty. Add content first.', 'warning');
      return;
    }
    try {
      await api.post('/tasks', {
        title: title || 'Task from note',
        description: rawText.slice(0, 300),
        status: 'TODO',
        priority: 'MEDIUM',
      });
      showSnack('Created task from note!');
    } catch {
      showSnack('Failed to create task.', 'error');
    }
  };

  // AI Prompt Handling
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
        const res = await ai.request('continueWriting', { content: rawText, instruction: prompt });
        if (res && res.continued) {
          setAiDialog({ open: true, mode: 'continue', text: res.continued, tasks: [] });
        }
      }
    } catch {
      // useAi handles setting ai.error
    }
  };

  const handleInsertText = (text) => {
    let newContent = content;
    if (aiDialog.mode === 'summarize') {
      newContent = `<blockquote style="border-left: 3px solid var(--color-brand, #FF3E00); padding-left: 12px; margin: 12px 0; color: var(--color-text-secondary);"><strong style="color: var(--color-text-primary);">AI Summary:</strong><br/>${text.replace(/\n/g, '<br/>')}</blockquote><br/>` + content;
    } else if (aiDialog.mode === 'title') {
      const cleanTitle = text.replace(/["']/g, '');
      setTitle(cleanTitle);
      setIsDirty(true);
      return;
    } else if (aiDialog.mode === 'improve') {
      newContent = text;
    } else if (aiDialog.mode === 'continue') {
      newContent = content + '<br/>' + text.replace(/\n/g, '<br/>');
    }
    
    setContent(newContent);
    if (editorRef.current) editorRef.current.innerHTML = newContent;
    setIsDirty(true);
  };

  const handleAddTasks = async (tasksToAdd) => {
    try {
      for (const t of tasksToAdd) {
        await api.post('/tasks', { title: t.title || t, status: 'TODO', priority: 'MEDIUM' });
      }
      showSnack(`Added ${tasksToAdd.length} tasks successfully!`);
    } catch {
      showSnack("Failed to add tasks.", 'error');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <CircularProgress sx={{ color: 'var(--color-brand, #FF3E00)' }} size={36} />
      </div>
    );
  }

  const activeTheme = getNoteTheme(color, colorType);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4">
      {/* ── Outer Editor Card with Neutral Surface & Luminous Accent ── */}
      <div 
        className="rounded-2xl border shadow-xl overflow-hidden flex flex-col transition-all duration-300 relative"
        style={{
          background: 'var(--color-surface, #FFFFFF)',
          borderColor: 'var(--color-border, #E3E3DF)',
          minHeight: 'calc(100vh - 150px)',
        }}
      >
        {/* Subtle luminous accent bar along the top edge derived from note theme */}
        <div 
          className="h-1 w-full transition-colors duration-300"
          style={{
            background: `linear-gradient(90deg, ${activeTheme.accent} 0%, var(--color-brand, #FF3E00) 100%)`,
            boxShadow: `0 0 12px ${activeTheme.glow}`,
          }}
        />

        {/* ── Editor Header Bar: Back, Title, Theme Pill, Convert to Task, Save Button & Delete ── */}
        <div 
          className="flex items-center justify-between gap-3 px-5 py-3.5 border-b transition-colors"
          style={{ 
            background: 'var(--color-surface-secondary, #F2F2EF)',
            borderColor: 'var(--color-border, #E3E3DF)' 
          }}
        >
          {/* Left: Back button & Title input */}
          <div className="flex items-center gap-2.5 flex-1 min-w-0">
            <Tooltip title="Back to notes">
              <IconButton
                onClick={() => navigate('/notes')}
                size="small"
                sx={{
                  color: 'text.primary',
                  borderRadius: 2,
                  p: 0.75,
                  border: 1,
                  borderColor: 'divider',
                  bgcolor: 'background.paper',
                  '&:hover': {
                    bgcolor: 'action.hover',
                    color: '#FF3E00',
                    borderColor: '#FF3E00'
                  }
                }}
              >
                <ArrowBackIcon sx={{ fontSize: 18 }} />
              </IconButton>
            </Tooltip>

            <input
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setIsDirty(true);
              }}
              placeholder="Note Title..."
              className="w-full bg-transparent text-lg sm:text-xl font-bold text-[var(--color-text-primary)] placeholder-[var(--color-text-muted)] outline-none border-b border-transparent focus:border-[var(--color-brand,#FF3E00)] transition-colors py-0.5"
            />
          </div>

          {/* Right: Theme Pill, Convert to Task, Save Button, Status & Delete */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Active Theme Pill */}
            <Tooltip title="Change note theme & color">
              <button
                onClick={() => setShowThemePicker(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all hover:scale-[1.02] shadow-xs cursor-pointer"
                style={{
                  background: activeTheme.gradient,
                  borderColor: activeTheme.border,
                  color: activeTheme.text,
                }}
              >
                <span 
                  className="w-2.5 h-2.5 rounded-full shrink-0 border border-white/60" 
                  style={{ backgroundColor: activeTheme.accent }}
                />
                <span className="truncate max-w-[120px]">{activeTheme.name}</span>
              </button>
            </Tooltip>

            {/* Quick action: Convert to task */}
            <Tooltip title="Convert note to task">
              <IconButton
                onClick={handleConvertToTask}
                size="small"
                sx={{
                  color: 'text.primary',
                  borderRadius: 2,
                  p: 0.75,
                  border: 1,
                  borderColor: 'divider',
                  bgcolor: 'background.paper',
                  '&:hover': {
                    bgcolor: 'action.hover',
                    color: '#FF3E00',
                    borderColor: '#FF3E00'
                  }
                }}
              >
                <PlaylistAddCheckIcon sx={{ fontSize: 20 }} />
              </IconButton>
            </Tooltip>

            {/* Manual Save Button — saves ONLY when user clicks this button */}
            <Button
              variant="contained"
              onClick={handleSave}
              disabled={saveState === 'saving'}
              startIcon={
                saveState === 'saving' ? (
                  <AutorenewIcon sx={{ fontSize: 16, animation: 'spin 1.5s linear infinite' }} />
                ) : saveState === 'saved' ? (
                  <CheckCircleIcon sx={{ fontSize: 16 }} />
                ) : (
                  <SaveIcon sx={{ fontSize: 16 }} />
                )
              }
              sx={{
                bgcolor: isDirty ? '#FF3E00' : 'rgba(255, 62, 0, 0.85)',
                color: '#FFFFFF',
                fontWeight: 600,
                fontSize: '0.8rem',
                textTransform: 'none',
                borderRadius: 2,
                px: 2,
                py: 0.65,
                boxShadow: isDirty ? '0 2px 10px rgba(255, 62, 0, 0.4)' : 'none',
                transition: 'all 0.2s',
                '&:hover': {
                  bgcolor: '#FF5722',
                  boxShadow: '0 4px 14px rgba(255, 62, 0, 0.5)',
                }
              }}
            >
              {saveState === 'saving' ? 'Saving...' : saveState === 'saved' ? 'Saved' : 'Save'}
            </Button>

            {/* Unsaved indicator badge */}
            {isDirty && (
              <span className="hidden sm:inline text-[11px] font-medium text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
                Unsaved
              </span>
            )}

            {/* Delete button */}
            <Tooltip title="Delete note">
              <IconButton
                onClick={() => setShowDeleteDialog(true)}
                size="small"
                sx={{
                  color: 'text.secondary',
                  borderRadius: 2,
                  p: 0.75,
                  border: 1,
                  borderColor: 'divider',
                  bgcolor: 'background.paper',
                  '&:hover': {
                    bgcolor: 'rgba(239, 68, 68, 0.08)',
                    color: '#EF4444',
                    borderColor: '#EF4444'
                  }
                }}
              >
                <DeleteOutlineIcon sx={{ fontSize: 19 }} />
              </IconButton>
            </Tooltip>
          </div>
        </div>

        {/* ── High-Contrast Formatting Toolbar with MUI Buttons & Icons & AI Assistant ── */}
        <div 
          className="flex flex-wrap items-center justify-between gap-3 px-6 py-2.5 border-b transition-colors"
          style={{
            background: 'var(--color-surface-secondary, #F2F2EF)',
            borderColor: 'var(--color-border, #E3E3DF)',
          }}
        >
          {/* Formatting Controls using MUI IconButton and Icons */}
          <Box 
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 0.25,
              p: 0.5,
              borderRadius: 2.5,
              bgcolor: 'background.paper',
              border: 1,
              borderColor: 'divider',
              boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
              overflowX: 'auto',
              maxWidth: '100%',
            }}
          >
            {/* History: Undo / Redo */}
            <Tooltip title="Undo (Ctrl+Z)">
              <IconButton 
                size="small" 
                onClick={() => formatDoc('undo')}
                sx={{ 
                  color: 'text.primary',
                  borderRadius: 1.5,
                  p: 0.75,
                  '&:hover': { bgcolor: 'action.hover', color: '#FF3E00' }
                }}
              >
                <UndoIcon sx={{ fontSize: 18 }} />
              </IconButton>
            </Tooltip>
            <Tooltip title="Redo (Ctrl+Y)">
              <IconButton 
                size="small" 
                onClick={() => formatDoc('redo')}
                sx={{ 
                  color: 'text.primary',
                  borderRadius: 1.5,
                  p: 0.75,
                  '&:hover': { bgcolor: 'action.hover', color: '#FF3E00' }
                }}
              >
                <RedoIcon sx={{ fontSize: 18 }} />
              </IconButton>
            </Tooltip>

            <Divider orientation="vertical" flexItem sx={{ mx: 0.5, my: 0.75 }} />

            {/* Headings */}
            <Tooltip title="Heading 1">
              <IconButton 
                size="small" 
                onClick={() => formatDoc('formatBlock', 'H1')}
                sx={{ 
                  color: 'text.primary',
                  borderRadius: 1.5,
                  p: 0.75,
                  minWidth: 32,
                  '&:hover': { bgcolor: 'action.hover', color: '#FF3E00' }
                }}
              >
                <Typography sx={{ fontWeight: 800, fontSize: 13, lineHeight: 1 }}>H1</Typography>
              </IconButton>
            </Tooltip>
            <Tooltip title="Heading 2">
              <IconButton 
                size="small" 
                onClick={() => formatDoc('formatBlock', 'H2')}
                sx={{ 
                  color: 'text.primary',
                  borderRadius: 1.5,
                  p: 0.75,
                  minWidth: 32,
                  '&:hover': { bgcolor: 'action.hover', color: '#FF3E00' }
                }}
              >
                <Typography sx={{ fontWeight: 800, fontSize: 13, lineHeight: 1 }}>H2</Typography>
              </IconButton>
            </Tooltip>

            <Divider orientation="vertical" flexItem sx={{ mx: 0.5, my: 0.75 }} />

            {/* Inlines: Bold, Italic, Underline, Strikethrough */}
            <Tooltip title="Bold (Ctrl+B)">
              <IconButton 
                size="small" 
                onClick={() => formatDoc('bold')}
                sx={{ 
                  color: 'text.primary',
                  borderRadius: 1.5,
                  p: 0.75,
                  '&:hover': { bgcolor: 'action.hover', color: '#FF3E00' }
                }}
              >
                <FormatBoldIcon sx={{ fontSize: 18 }} />
              </IconButton>
            </Tooltip>
            <Tooltip title="Italic (Ctrl+I)">
              <IconButton 
                size="small" 
                onClick={() => formatDoc('italic')}
                sx={{ 
                  color: 'text.primary',
                  borderRadius: 1.5,
                  p: 0.75,
                  '&:hover': { bgcolor: 'action.hover', color: '#FF3E00' }
                }}
              >
                <FormatItalicIcon sx={{ fontSize: 18 }} />
              </IconButton>
            </Tooltip>
            <Tooltip title="Underline (Ctrl+U)">
              <IconButton 
                size="small" 
                onClick={() => formatDoc('underline')}
                sx={{ 
                  color: 'text.primary',
                  borderRadius: 1.5,
                  p: 0.75,
                  '&:hover': { bgcolor: 'action.hover', color: '#FF3E00' }
                }}
              >
                <FormatUnderlinedIcon sx={{ fontSize: 18 }} />
              </IconButton>
            </Tooltip>
            <Tooltip title="Strikethrough">
              <IconButton 
                size="small" 
                onClick={() => formatDoc('strikeThrough')}
                sx={{ 
                  color: 'text.primary',
                  borderRadius: 1.5,
                  p: 0.75,
                  '&:hover': { bgcolor: 'action.hover', color: '#FF3E00' }
                }}
              >
                <StrikethroughSIcon sx={{ fontSize: 18 }} />
              </IconButton>
            </Tooltip>

            <Divider orientation="vertical" flexItem sx={{ mx: 0.5, my: 0.75 }} />

            {/* Lists: Bullets, Numbers */}
            <Tooltip title="Bullet List">
              <IconButton 
                size="small" 
                onClick={() => formatDoc('insertUnorderedList')}
                sx={{ 
                  color: 'text.primary',
                  borderRadius: 1.5,
                  p: 0.75,
                  '&:hover': { bgcolor: 'action.hover', color: '#FF3E00' }
                }}
              >
                <FormatListBulletedIcon sx={{ fontSize: 18 }} />
              </IconButton>
            </Tooltip>
            <Tooltip title="Numbered List">
              <IconButton 
                size="small" 
                onClick={() => formatDoc('insertOrderedList')}
                sx={{ 
                  color: 'text.primary',
                  borderRadius: 1.5,
                  p: 0.75,
                  '&:hover': { bgcolor: 'action.hover', color: '#FF3E00' }
                }}
              >
                <FormatListNumberedIcon sx={{ fontSize: 18 }} />
              </IconButton>
            </Tooltip>

            <Divider orientation="vertical" flexItem sx={{ mx: 0.5, my: 0.75 }} />

            {/* Quote, Code */}
            <Tooltip title="Quote">
              <IconButton 
                size="small" 
                onClick={() => formatDoc('formatBlock', 'blockquote')}
                sx={{ 
                  color: 'text.primary',
                  borderRadius: 1.5,
                  p: 0.75,
                  '&:hover': { bgcolor: 'action.hover', color: '#FF3E00' }
                }}
              >
                <FormatQuoteIcon sx={{ fontSize: 18 }} />
              </IconButton>
            </Tooltip>
            <Tooltip title="Code Block">
              <IconButton 
                size="small" 
                onClick={() => formatDoc('formatBlock', 'pre')}
                sx={{ 
                  color: 'text.primary',
                  borderRadius: 1.5,
                  p: 0.75,
                  '&:hover': { bgcolor: 'action.hover', color: '#FF3E00' }
                }}
              >
                <CodeIcon sx={{ fontSize: 18 }} />
              </IconButton>
            </Tooltip>

            <Divider orientation="vertical" flexItem sx={{ mx: 0.5, my: 0.75 }} />

            {/* Alignments */}
            <Tooltip title="Align Left">
              <IconButton 
                size="small" 
                onClick={() => formatDoc('justifyLeft')}
                sx={{ 
                  color: 'text.primary',
                  borderRadius: 1.5,
                  p: 0.75,
                  '&:hover': { bgcolor: 'action.hover', color: '#FF3E00' }
                }}
              >
                <FormatAlignLeftIcon sx={{ fontSize: 18 }} />
              </IconButton>
            </Tooltip>
            <Tooltip title="Align Center">
              <IconButton 
                size="small" 
                onClick={() => formatDoc('justifyCenter')}
                sx={{ 
                  color: 'text.primary',
                  borderRadius: 1.5,
                  p: 0.75,
                  '&:hover': { bgcolor: 'action.hover', color: '#FF3E00' }
                }}
              >
                <FormatAlignCenterIcon sx={{ fontSize: 18 }} />
              </IconButton>
            </Tooltip>
            <Tooltip title="Align Right">
              <IconButton 
                size="small" 
                onClick={() => formatDoc('justifyRight')}
                sx={{ 
                  color: 'text.primary',
                  borderRadius: 1.5,
                  p: 0.75,
                  '&:hover': { bgcolor: 'action.hover', color: '#FF3E00' }
                }}
              >
                <FormatAlignRightIcon sx={{ fontSize: 18 }} />
              </IconButton>
            </Tooltip>
          </Box>

          {/* AI Assistance Prompt Box */}
          <div className="flex-1 max-w-md w-full">
            <AiPromptBox 
              onSubmit={handleAiPrompt} 
              isLoading={ai.isLoading} 
              error={ai.error} 
              placeholder="Ask AI: Summarize, Improve, Extract tasks..." 
            />
          </div>
        </div>

        {/* ── Writing Area with Automatic Dark/Light Contrast ── */}
        <div className="flex-1 p-6 sm:p-10 overflow-y-auto">
          <div
            ref={editorRef}
            contentEditable
            role="textbox"
            aria-multiline="true"
            aria-label="Note Content Editor"
            onInput={handleEditorInput}
            className="w-full min-h-[420px] outline-none text-[15px] sm:text-[16px] leading-[1.8] text-[var(--color-text-primary)] prose dark:prose-invert max-w-none focus:outline-none"
            style={{
              fontFamily: 'Inter, -apple-system, sans-serif',
            }}
          />
        </div>
      </div>

      {/* ── Theme Picker Popover ── */}
      <NoteThemePicker
        isOpen={showThemePicker}
        onClose={() => setShowThemePicker(false)}
        initialTheme={color}
        initialColorType={colorType}
        onApplyTheme={({ color: newColor, colorType: newType }) => {
          setColor(newColor);
          setColorType(newType);
          setIsDirty(true);
          showSnack('Theme selected. Click Save to persist changes.');
        }}
      />

      {/* ── AI Results Dialog ── */}
      <AiResultDialog 
        open={aiDialog.open && aiDialog.mode !== 'tasks'} 
        onClose={() => setAiDialog({ ...aiDialog, open: false })} 
        onInsert={handleInsertText} 
        resultText={aiDialog.text}
        title={`AI Result: ${aiDialog.mode}`}
      />
      
      {/* ── AI Tasks Dialog ── */}
      <AiTasksDialog
        open={aiDialog.open && aiDialog.mode === 'tasks'}
        onClose={() => setAiDialog({ ...aiDialog, open: false })}
        onAddTasks={handleAddTasks}
        tasks={aiDialog.tasks}
      />

      {/* ── Delete Confirm Dialog ── */}
      <Dialog
        open={showDeleteDialog}
        onClose={() => setShowDeleteDialog(false)}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: {
            bgcolor: 'var(--color-surface-elevated, #FFFFFF)',
            border: '1px solid var(--color-border, #E3E3DF)',
            borderRadius: 3,
            backgroundImage: 'none',
          }
        }}
      >
        <DialogTitle sx={{ color: 'var(--color-text-primary)', fontWeight: 600, borderBottom: '1px solid var(--color-border)' }}>
          Delete Note?
        </DialogTitle>
        <DialogContent sx={{ pt: '20px !important' }}>
          <p className="text-sm text-[var(--color-text-muted)] m-0">
            This note will be permanently deleted. Are you sure?
          </p>
        </DialogContent>
        <DialogActions sx={{ p: 2.5, borderTop: '1px solid var(--color-border)' }}>
          <Button 
            onClick={() => setShowDeleteDialog(false)} 
            disabled={deleting} 
            sx={{ textTransform: 'none', color: 'text.secondary' }}
          >
            Cancel
          </Button>
          <Button 
            onClick={handleDeleteConfirm} 
            disabled={deleting} 
            variant="contained"
            color="error"
            sx={{ textTransform: 'none', fontWeight: 600 }}
          >
            {deleting ? 'Deleting...' : 'Delete'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* ── Toast Snackbar ── */}
      <Snackbar 
        open={snack.open} 
        autoHideDuration={3000} 
        onClose={() => setSnack(s => ({ ...s, open: false }))} 
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert 
          onClose={() => setSnack(s => ({ ...s, open: false }))} 
          severity={snack.severity} 
          sx={{ 
            bgcolor: 'var(--color-surface-elevated)', 
            color: 'var(--color-text-primary)', 
            border: '1px solid var(--color-border)' 
          }}
        >
          {snack.message}
        </Alert>
      </Snackbar>
    </div>
  );
}
