import React, { useState } from 'react';
import { Sparkles, CornerDownLeft, Loader2 } from 'lucide-react';
import { useAi } from '../../hooks/useAi';
import { AiTasksDialog } from '../ai/AiResultDialog';
import api from '../../services/api';

export default function DashboardAiPromptBox({ onSuccess }) {
  const [prompt, setPrompt] = useState('');
  const ai = useAi();

  const [aiTasksDialog, setAiTasksDialog] = useState({ open: false, tasks: [] });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!prompt.trim() || ai.isLoading) return;
    
    try {
      const res = await ai.request('extractTasks', { content: prompt });
      if (res && res.tasks && res.tasks.length > 0) {
        setAiTasksDialog({ open: true, tasks: res.tasks });
      } else {
        ai.setError("No tasks could be extracted from your input.");
      }
    } catch (err) {
      // ai hook handles error
    }
  };

  const handleAddTasks = async (tasksToAdd) => {
    try {
      let count = 0;
      for (const task of tasksToAdd) {
        await api.post('/tasks', { title: task.title || task, status: 'TODO', priority: task.priority || 'medium' });
        count++;
      }
      alert(`Successfully added ${count} tasks!`);
      setPrompt('');
      if (onSuccess) onSuccess();
    } catch (err) {
      ai.setError("Failed to add tasks.");
    }
  };

  return (
    <>
      <form
        onSubmit={handleSubmit}
        className={`flex items-center w-full h-[60px] bg-[var(--color-surface)] border rounded-[18px] mb-2 px-3 transition-all duration-300 shadow-[var(--shadow-card)] focus-within:shadow-[0_4px_32px_rgba(255,102,0,0.1)] ` + 
          (ai.error ? 'border-[#EF4444] focus-within:border-[#EF4444]' : 'border-[var(--color-border)] focus-within:border-[var(--color-brand)]')}
      >
        <div className="p-2.5 text-[#06B6D4] flex items-center justify-center shrink-0">
          <Sparkles size={20} strokeWidth={2} />
        </div>
        
        <input
          className="flex-1 bg-transparent border-none outline-none text-[15px] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-secondary)] placeholder:opacity-70 px-2"
          placeholder="What would you like to focus on today? (e.g. Call John tomorrow)"
          value={prompt}
          onChange={(e) => { setPrompt(e.target.value); ai.setError(null); }}
          disabled={ai.isLoading}
        />
        
        {ai.isLoading ? (
          <div className="p-2.5 flex items-center justify-center shrink-0 text-[var(--color-brand)]">
            <Loader2 size={18} className="animate-spin" />
          </div>
        ) : (
          <button 
            type="submit" 
            disabled={!prompt.trim()}
            className={"p-2.5 flex items-center justify-center shrink-0 rounded-xl transition-all duration-200 outline-none " + 
              (prompt.trim() ? "bg-[var(--color-brand)] text-white hover:bg-[var(--color-brand-hover)] cursor-pointer shadow-sm" : "bg-[var(--color-surface-secondary)] text-[var(--color-text-muted)] cursor-not-allowed")}
          >
            <CornerDownLeft size={18} />
          </button>
        )}
      </form>

      {ai.error && (
        <div className="text-[#EF4444] text-[13px] ml-4 mb-4 transition-opacity duration-300">
          {ai.error}
        </div>
      )}
      
      {!ai.error && <div className="mb-8"></div>}

      <AiTasksDialog
        open={aiTasksDialog.open}
        onClose={() => setAiTasksDialog({ ...aiTasksDialog, open: false })}
        onAddTasks={handleAddTasks}
        tasks={aiTasksDialog.tasks}
      />
    </>
  );
}



