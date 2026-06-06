/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trash2, Plus, Check, Clock, ListTodo } from 'lucide-react';
import { Task } from '../types';
import { playChime } from '../utils/audio';

interface TaskSectionProps {
  tasks: Task[];
  addTask: (text: string) => void;
  toggleComplete: (id: string) => void;
  deleteTask: (id: string) => void;
  focusTaskId: string | null;
  setFocusTaskId: (id: string | null) => void;
  soundEnabled: boolean;
}

export default function TaskSection({
  tasks,
  addTask,
  toggleComplete,
  deleteTask,
  focusTaskId,
  setFocusTaskId,
  soundEnabled,
}: TaskSectionProps) {
  const [inputText, setInputText] = useState('');
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    
    if (soundEnabled) playChime('click');
    addTask(inputText.trim());
    setInputText('');
  };

  const handleToggle = (id: string) => {
    if (soundEnabled) playChime('click');
    toggleComplete(id);
  };

  const handleDelete = (id: string) => {
    if (soundEnabled) playChime('click');
    deleteTask(id);
  };

  const handleSelectFocus = (task: Task) => {
    // Toggle focus task
    if (soundEnabled) playChime('click');
    if (focusTaskId === task.id) {
      setFocusTaskId(null);
    } else {
      setFocusTaskId(task.id);
    }
  };

  // Filter logic
  const filteredTasks = tasks.filter(t => {
    if (filter === 'active') return !t.completed;
    if (filter === 'completed') return t.completed;
    return true;
  });

  // Count completions
  const completedCount = tasks.filter(t => t.completed).length;

  return (
    <div className="w-full flex flex-col">
      <div className="flex items-center justify-between mb-5 px-1 font-sans">
        <h2 className="text-xs font-bold text-slate-400 tracking-widest uppercase select-none">
          TÂCHES AUJOURD'HUI
        </h2>
        <span className="text-[10px] font-semibold text-slate-500 bg-white/40 border border-white/60 px-2 py-0.5 rounded-md">
          {completedCount} / {tasks.length} terminées
        </span>
      </div>

      {/* Input Form */}
      <form onSubmit={handleSubmit} className="flex gap-2 mb-4">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Ajouter une tâche..."
          className="flex-1 px-4 py-3 rounded-2xl text-xs sm:text-sm glass-input placeholder-slate-400 font-sans focus:outline-none"
          maxLength={120}
          id="task-input-field"
        />
        <button
          type="submit"
          className="px-4 py-3 rounded-2xl bg-indigo-600 text-white hover:bg-indigo-700 font-semibold transition-all flex items-center justify-center shrink-0 shadow-sm active:scale-95 cursor-pointer"
          id="task-submit-btn"
          title="Ajouter la tâche"
        >
          <Plus className="h-5 w-5" />
        </button>
      </form>

      {/* Filters */}
      <div className="flex gap-1 p-1 bg-white/20 border border-white/30 rounded-full mb-5 self-start shadow-sm">
        <button
          onClick={() => setFilter('all')}
          className={`px-3 py-1.5 rounded-full text-[10px] sm:text-xs font-bold select-none transition-all cursor-pointer ${
            filter === 'all'
              ? 'bg-[#6366f1] text-white shadow-sm shadow-indigo-500/15'
              : 'text-slate-500 hover:text-slate-800'
          }`}
          id="filter-tasks-all"
        >
          Toutes
        </button>
        <button
          onClick={() => setFilter('active')}
          className={`px-3 py-1.5 rounded-full text-[10px] sm:text-xs font-bold select-none transition-all cursor-pointer ${
            filter === 'active'
              ? 'bg-[#6366f1] text-white shadow-sm shadow-indigo-500/15'
              : 'text-slate-500 hover:text-slate-800'
          }`}
          id="filter-tasks-active"
        >
          Actives
        </button>
        <button
          onClick={() => setFilter('completed')}
          className={`px-3 py-1.5 rounded-full text-[10px] sm:text-xs font-bold select-none transition-all cursor-pointer ${
            filter === 'completed'
              ? 'bg-[#6366f1] text-white shadow-sm shadow-indigo-500/15'
              : 'text-slate-500 hover:text-slate-800'
          }`}
          id="filter-tasks-completed"
        >
          Complétées
        </button>
      </div>

      {/* Task List container */}
      <div className="max-h-[320px] overflow-y-auto pr-1 flex flex-col gap-2.5">
        <AnimatePresence initial={false} mode="popLayout">
          {filteredTasks.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="text-center py-10 px-4 rounded-2xl border border-dashed border-white/60 bg-white/10"
            >
              <p className="text-xs text-slate-400 font-semibold leading-relaxed">
                {filter === 'all'
                  ? 'Aucune tâche pour aujourd\'hui. Entrez un libellé ci-dessus !'
                  : filter === 'active'
                  ? 'Toutes vos tâches actuelles sont terminées !'
                  : 'Aucune tâche complétée pour le moment.'}
              </p>
            </motion.div>
          ) : (
            filteredTasks.map((task) => (
              <motion.div
                key={task.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -15 }}
                transition={{ type: 'spring', stiffness: 500, damping: 40 }}
                className={`group flex items-center justify-between p-3.5 rounded-2xl border transition-all ${
                  task.completed
                    ? 'bg-white/10 border-white/10 opacity-60'
                    : focusTaskId === task.id
                    ? 'bg-[#6366f1]/5 border-[#6366f1]/30 ring-2 ring-[#6366f1]/5'
                    : 'bg-white/30 border-white/20 hover:bg-white/50 hover:border-white/40'
                }`}
              >
                <div className="flex items-center gap-3 flex-1 min-w-0 pr-2">
                  {/* Complete Checkbox */}
                  <button
                    onClick={() => handleToggle(task.id)}
                    className={`h-5 w-5 rounded-md border-2 flex items-center justify-center shrink-0 cursor-pointer transition-all ${
                      task.completed
                        ? 'bg-[#6366f1] border-[#6366f1] text-white'
                        : 'border-[#cbd5e1] hover:border-[#6366f1] text-transparent hover:text-indigo-400'
                    }`}
                    id={`checkbox-task-${task.id}`}
                    aria-label="Marquer comme complétée"
                  >
                    <Check className="h-3.5 w-3.5 stroke-[4.5]" />
                  </button>

                  {/* Task message / text */}
                  <span
                    onClick={() => handleToggle(task.id)}
                    className={`text-xs sm:text-sm text-slate-700 cursor-pointer select-none truncate font-sans ${
                      task.completed ? 'line-through text-slate-400/80 font-medium' : 'font-medium'
                    }`}
                  >
                    {task.text}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {/* Select Task for Focus */}
                  {!task.completed && (
                    <button
                      onClick={() => handleSelectFocus(task)}
                      className={`p-1.5 rounded-lg transition-colors focus:outline-none cursor-pointer ${
                        focusTaskId === task.id
                          ? 'text-[#6366f1] bg-white/70'
                          : 'text-[#cbd5e1] hover:text-[#6366f1] hover:bg-white/40'
                      }`}
                      title={focusTaskId === task.id ? "Focusing" : "Focus on task"}
                      id={`btn-focus-task-${task.id}`}
                    >
                      <Clock className="h-4 w-4" />
                    </button>
                  )}

                  {/* Delete Button */}
                  <button
                    onClick={() => handleDelete(task.id)}
                    className="p-1.5 rounded-lg text-[#cbd5e1] hover:text-red-500 hover:bg-white/40 transition-colors focus:outline-none cursor-pointer"
                    title="Supprimer la tâche"
                    id={`btn-delete-task-${task.id}`}
                  >
                    <Plus className="h-4.5 w-4.5 rotate-45" />
                  </button>
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
