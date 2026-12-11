import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Bold, Italic, Underline, Strikethrough, Heading1, Heading2, Save, Trash2, CheckCircle2, Wand2, ListTodo, X } from 'lucide-react';
import api from '../services/api';

const colorOptions = [
  { name: 'default', hex: '#1f2937' },
  { name: 'red', hex: '#7f1d1d' },
  { name: 'blue', hex: '#1e3a8a' },
  { name: 'green', hex: '#14532d' },
  { name: 'yellow', hex: '#713f12' },
];

const colorClasses = {
  default: 'bg-gray-800 text-gray-100',
  red: 'bg-red-900/40 text-red-100',
  blue: 'bg-blue-900/40 text-blue-100',
  green: 'bg-green-900/40 text-green-100',
  yellow: 'bg-yellow-900/40 text-yellow-100',
};

export default function NoteEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [color, setColor] = useState('default');
  
  const [loading, setLoading] = useState(true);
  const [saveState, setSaveState] = useState('idle'); 
  const editorRef = useRef(null);
  
  const initialLoadDone = useRef(false);

  // AI Modal States
  const [showAiModal, setShowAiModal] = useState(false);
  const [aiMode, setAiMode] = useState(''); // 'summarize' or 'tasks'
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState(null);
  const [aiError, setAiError] = useState('');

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
      } catch (error) {
        console.error('Failed to load note', error);
        navigate('/notes');
      } finally {
        setLoading(false);
      }
    };
    fetchNote();
  }, [id, navigate]);

  const saveNote = useCallback(async (currentTitle, currentContent, currentColor) => {
    setSaveState('saving');
    try {
      await api.put(`/notes/${id}`, {
        title: currentTitle,
        content: currentContent,
        color: currentColor
      });
      setSaveState('saved');
      setTimeout(() => setSaveState('idle'), 2000);
    } catch (error) {
      console.error('Failed to save note', error);
      setSaveState('error');
    }
  }, [id]);

  useEffect(() => {
    if (!initialLoadDone.current) return;
    const delay = setTimeout(() => {
      saveNote(title, content, color);
    }, 1500);
    return () => clearTimeout(delay);
  }, [title, content, color, saveNote]);

  const formatDoc = (cmd, value = null) => {
    document.execCommand(cmd, false, value);
    if (editorRef.current) setContent(editorRef.current.innerHTML);
  };

  const handleEditorInput = () => {
    if (editorRef.current) setContent(editorRef.current.innerHTML);
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this note?')) return;
    try {
      await api.delete(`/notes/${id}`);
      navigate('/notes');
    } catch (error) {
      console.error('Failed to delete note', error);
    }
  };

  const stripHtml = (html) => {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    return doc.body.textContent || '';
  };

  const handleAiAction = async (mode) => {
    const rawText = stripHtml(content);
    if (!rawText.trim()) return alert('Note is empty.');
    
    setAiMode(mode);
    setAiResult(null);
    setAiError('');
    setShowAiModal(true);
    setAiLoading(true);

    try {
      const endpoint = mode === 'summarize' ? '/ai/summarize' : '/ai/extract-tasks';
      const res = await api.post(endpoint, { content: rawText });
      if (res.data.success) {
        setAiResult(res.data.data);
      }
    } catch (err) {
      setAiError(err.response?.data?.message || 'Failed to process AI request.');
    } finally {
      setAiLoading(false);
    }
  };

  const applyAiResult = async () => {
    if (aiMode === 'summarize' && typeof aiResult === 'string') {
      const summaryHtml = `<blockquote><strong>AI Summary:</strong><br/>${aiResult.replace(/\n/g, '<br/>')}</blockquote><br/>`;
      const newContent = summaryHtml + content;
      setContent(newContent);
      if (editorRef.current) editorRef.current.innerHTML = newContent;
      saveNote(title, newContent, color);
      setShowAiModal(false);
    } else if (aiMode === 'tasks' && Array.isArray(aiResult)) {
      try {
        for (const taskStr of aiResult) {
          await api.post('/tasks', { title: taskStr, status: 'TODO' });
        }
        alert(`Successfully created ${aiResult.length} tasks!`);
        setShowAiModal(false);
      } catch (err) {
        alert('Failed to save tasks.');
      }
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center p-12">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-brand-accent border-b-2"></div>
      </div>
    );
  }

  const themeClass = colorClasses[color] || colorClasses.default;

  return (
    <div className={`min-h-[calc(100vh-8rem)] rounded-xl border border-gray-700 shadow-xl overflow-hidden transition-colors duration-300 ${themeClass} flex flex-col relative`}>
      
      {/* Top Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 border-b border-black/20 bg-black/10">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/notes')} className="p-2 bg-black/20 hover:bg-black/40 rounded-lg transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </button>
          
          <input 
            type="text" 
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="bg-transparent text-xl md:text-2xl font-bold focus:outline-none w-full md:w-auto placeholder-white/50"
            placeholder="Note Title"
          />
        </div>

        <div className="flex items-center gap-4">
          <div className="flex gap-2 bg-black/20 p-1.5 rounded-lg">
            {colorOptions.map(opt => (
              <button
                key={opt.name}
                onClick={() => setColor(opt.name)}
                className={`w-6 h-6 rounded-full border-2 transition-transform ${color === opt.name ? 'border-white scale-110' : 'border-transparent hover:scale-110'}`}
                style={{ backgroundColor: opt.hex }}
                title={`Theme: ${opt.name}`}
              />
            ))}
          </div>
          
          <div className="flex items-center gap-2 text-sm text-white/60 min-w-[80px] justify-end">
            {saveState === 'saving' && <span className="flex items-center gap-1"><Save className="w-4 h-4 animate-pulse" /> Saving...</span>}
            {saveState === 'saved' && <span className="flex items-center gap-1 text-green-400"><CheckCircle2 className="w-4 h-4" /> Saved</span>}
          </div>

          <button onClick={handleDelete} className="p-2 text-red-300 hover:text-red-200 hover:bg-black/20 rounded-lg transition-colors">
            <Trash2 className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Formatting & AI Toolbar */}
      <div className="flex flex-wrap items-center justify-between p-2 border-b border-black/20 bg-black/5">
        <div className="flex items-center gap-1 overflow-x-auto">
          <button onClick={() => formatDoc('formatBlock', 'H1')} className="p-2 hover:bg-black/20 rounded transition-colors" title="Heading 1"><Heading1 className="w-4 h-4" /></button>
          <button onClick={() => formatDoc('formatBlock', 'H2')} className="p-2 hover:bg-black/20 rounded transition-colors" title="Heading 2"><Heading2 className="w-4 h-4" /></button>
          <div className="w-px h-6 bg-black/20 mx-2" />
          <button onClick={() => formatDoc('bold')} className="p-2 hover:bg-black/20 rounded transition-colors" title="Bold"><Bold className="w-4 h-4" /></button>
          <button onClick={() => formatDoc('italic')} className="p-2 hover:bg-black/20 rounded transition-colors" title="Italic"><Italic className="w-4 h-4" /></button>
          <button onClick={() => formatDoc('underline')} className="p-2 hover:bg-black/20 rounded transition-colors" title="Underline"><Underline className="w-4 h-4" /></button>
          <button onClick={() => formatDoc('strikeThrough')} className="p-2 hover:bg-black/20 rounded transition-colors" title="Strikethrough"><Strikethrough className="w-4 h-4" /></button>
        </div>
        <div className="flex items-center gap-2 mt-2 md:mt-0">
          <button onClick={() => handleAiAction('summarize')} className="flex items-center gap-1 text-xs font-bold bg-brand-accent text-gray-900 px-3 py-1.5 rounded hover:bg-[#d6b01a] transition-colors">
            <Wand2 className="w-3.5 h-3.5" /> Summarize
          </button>
          <button onClick={() => handleAiAction('tasks')} className="flex items-center gap-1 text-xs font-bold bg-brand-accent text-gray-900 px-3 py-1.5 rounded hover:bg-[#d6b01a] transition-colors">
            <ListTodo className="w-3.5 h-3.5" /> Extract Tasks
          </button>
        </div>
      </div>

      {/* Editor Content */}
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

      {/* AI Modal */}
      {showAiModal && (
        <div className="absolute inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-gray-900 border border-gray-700 rounded-xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-full">
            <div className="px-6 py-4 border-b border-gray-800 flex justify-between items-center bg-gray-800/50">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Wand2 className="w-5 h-5 text-brand-accent" />
                {aiMode === 'summarize' ? 'AI Summary' : 'Extracted Tasks'}
              </h2>
              <button onClick={() => setShowAiModal(false)} className="text-gray-400 hover:text-white transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-6 flex-1 overflow-y-auto">
              {aiLoading ? (
                <div className="flex flex-col items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-brand-accent border-b-2 mb-4"></div>
                  <p className="text-gray-400 text-sm">Gemini is thinking...</p>
                </div>
              ) : aiError ? (
                <div className="bg-red-500/10 border border-red-500/50 text-red-400 p-4 rounded-lg">
                  {aiError}
                </div>
              ) : aiResult ? (
                <div className="text-gray-200 text-sm whitespace-pre-wrap">
                  {aiMode === 'tasks' && Array.isArray(aiResult) ? (
                    <ul className="list-disc pl-5 space-y-2">
                      {aiResult.map((t, i) => <li key={i}>{t}</li>)}
                    </ul>
                  ) : (
                    aiResult
                  )}
                </div>
              ) : null}
            </div>

            <div className="p-4 border-t border-gray-800 bg-gray-800/30 flex justify-end gap-3">
              <button onClick={() => setShowAiModal(false)} className="px-4 py-2 text-sm font-medium text-gray-300 hover:text-white transition-colors">
                Cancel
              </button>
              <button 
                onClick={applyAiResult} 
                disabled={aiLoading || aiError || !aiResult}
                className="bg-brand-accent hover:bg-[#d6b01a] text-gray-900 px-5 py-2 rounded-lg text-sm font-bold transition-colors disabled:opacity-50"
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
