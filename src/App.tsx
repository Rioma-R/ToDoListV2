/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { Sparkles, HelpCircle, Trophy } from 'lucide-react';
import { Task, TimerMode, TimerConfig } from './types';
import TimerSection from './components/TimerSection';
import TaskSection from './components/TaskSection';
import { playChime } from './utils/audio';

// Default configurations
const DEFAULT_CONFIG: TimerConfig = {
  focus: 25,
  shortBreak: 5,
  longBreak: 15,
};

export default function App() {
  // --- STATE ---
  // Lazy initialization of tasks from localStorage
  const [tasks, setTasks] = useState<Task[]>(() => {
    try {
      const saved = localStorage.getItem('focusflow_tasks');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Lazy initialization of config from localStorage
  const [config, setConfig] = useState<TimerConfig>(() => {
    try {
      const saved = localStorage.getItem('focusflow_config');
      return saved ? JSON.parse(saved) : DEFAULT_CONFIG;
    } catch {
      return DEFAULT_CONFIG;
    }
  });

  // Sound enablement state
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('focusflow_sound');
      return saved !== 'false'; // Default to true
    } catch {
      return true;
    }
  });

  const [mode, setMode] = useState<TimerMode>('focus');
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [timeLeft, setTimeLeft] = useState<number>(() => config.focus * 60);
  const [focusTaskId, setFocusTaskId] = useState<string | null>(null);

  // Motivational message selection
  const [motivationalMessage, setMotivationalMessage] = useState<string>(
    "Chaque minute de concentration vous rapproche de vos objectifs."
  );

  // --- REFS ---
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  // --- HELPERS ---
  const initialTimeForMode = (m: TimerMode): number => {
    return config[m] * 60;
  };

  // --- EFFECTS ---
  // Handle tasks persistence on changes
  useEffect(() => {
    localStorage.setItem('focusflow_tasks', JSON.stringify(tasks));
  }, [tasks]);

  // Handle config persistence on changes
  useEffect(() => {
    localStorage.setItem('focusflow_config', JSON.stringify(config));
  }, [config]);

  // Handle sound preference persistence
  useEffect(() => {
    localStorage.setItem('focusflow_sound', soundEnabled ? 'true' : 'false');
  }, [soundEnabled]);

  // Handle resetting time when configurations change
  useEffect(() => {
    if (!isRunning) {
      setTimeLeft(initialTimeForMode(mode));
    }
  }, [config, mode]); // Depend on primitive values or stable reference

  // Core Timer Interval logic
  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            // Timer complete!
            setIsRunning(false);
            if (intervalRef.current) clearInterval(intervalRef.current);
            
            // Audio alert notification
            if (soundEnabled) {
              playChime('success');
            }

            // Standard focus completed action
            if (mode === 'focus') {
              // Try to mark the focused task as complete
              if (focusTaskId) {
                setTasks((prevTasks) =>
                  prevTasks.map((t) => (t.id === focusTaskId ? { ...t, completed: true } : t))
                );
                setFocusTaskId(null);
                setMotivationalMessage("Excellent travail ! Votre tâche de focus a été complétée !");
              } else {
                setMotivationalMessage("Bravo ! Session de concentration terminée. Prenez une pause méritée.");
              }
            } else {
              setMotivationalMessage("Pause terminée. Prêt pour une nouvelle session de focus ?");
            }

            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning, mode, focusTaskId, soundEnabled]); // Depend safe hook variables

  // Document Title timer reflect
  useEffect(() => {
    const mins = Math.floor(timeLeft / 60);
    const secs = timeLeft % 60;
    const timeStr = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    const modeLabel = mode === 'focus' ? 'Concentration' : 'Pause';
    
    if (isRunning) {
      document.title = `[${timeStr}] ${modeLabel} | FocusFlow`;
    } else {
      document.title = 'FocusFlow | Productivité & Pomodoro';
    }
  }, [timeLeft, isRunning, mode]);

  // --- ACTIONS ---
  const resetTimer = () => {
    setIsRunning(false);
    setTimeLeft(initialTimeForMode(mode));
  };

  const handleModeChange = (newMode: TimerMode) => {
    setIsRunning(false);
    setMode(newMode);
    setTimeLeft(config[newMode] * 60);
  };

  const updateConfig = (key: keyof TimerConfig, val: number) => {
    setConfig((prev) => ({
      ...prev,
      [key]: val,
    }));
  };

  // Task list manipulators
  const handleAddTask = (text: string) => {
    const newTask: Task = {
      id: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 9),
      text,
      completed: false,
      createdAt: Date.now(),
    };
    setTasks((prev) => [newTask, ...prev]);
    
    // Choose randomly a supportive micro message to surprise user
    const motivationals = [
      "Superbe ! Une tâche s'ajoute à votre feuille de route.",
      "Objectif défini ! Concentrez-vous pour le réaliser.",
      "Bonne initiative, chaque tâche terminée est une victoire !",
      "Préparez votre espace de travail et démarrez le minuteur.",
    ];
    setMotivationalMessage(motivationals[Math.floor(Math.random() * motivationals.length)]);
  };

  const handleToggleComplete = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === id) {
          const nextCompleted = !t.completed;
          if (nextCompleted && id === focusTaskId) {
            setFocusTaskId(null);
          }
          return { ...t, completed: nextCompleted };
        }
        return t;
      })
    );
  };

  const handleDeleteTask = (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
    if (id === focusTaskId) {
      setFocusTaskId(null);
    }
  };

  // Extract selected task text to render on clock
  const activeTask = tasks.find((t) => t.id === focusTaskId);
  const activeTaskText = activeTask ? activeTask.text : null;

  // Track global productivity count
  const allCompletedTasks = tasks.filter((t) => t.completed).length;

  return (
    <div className="relative min-h-screen bg-slate-50 overflow-x-hidden flex flex-col justify-between font-sans">
      
      {/* Soft pastel decorative dynamic backdrop bubbles */}
      <div className="absolute top-[-10%] left-[-15%] w-[50%] h-[50%] rounded-full bg-indigo-200/30 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[5%] right-[-10%] w-[45%] h-[45%] rounded-full bg-purple-200/40 blur-[110px] pointer-events-none" />
      <div className="absolute top-[40%] left-[60%] w-[35%] h-[35%] rounded-full bg-sky-200/30 blur-[80px] pointer-events-none" />

      {/* Main content body */}
      <div className="w-full max-w-4xl lg:max-w-5xl mx-auto px-4 py-8 sm:py-12 flex-1 flex flex-col justify-center relative z-10">
        
        {/* Header container */}
        <motion.div 
          initial={{ opacity: 0, y: -15 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/60 rounded-full border border-slate-200/30 mb-3 glass-panel">
            <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
            <span className="text-[10px] font-bold tracking-wider text-slate-600 uppercase">
              Productivité & Pomodoro
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-800 tracking-tight">
            Focus<span className="bg-gradient-to-r from-indigo-600 to-indigo-800 bg-clip-text text-transparent">Flow</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-2 font-medium max-w-[420px] mx-auto leading-relaxed">
            Trouvez votre rythme idéal, optimisez votre concentration et accomplissez vos tâches sereinement.
          </p>
        </motion.div>

        {/* Central dynamic workspace layout structured with elegant glassmorphism */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="w-full rounded-3xl glass-card overflow-hidden flex flex-col md:flex-row shadow-2xl"
          id="main-app-container"
        >
          {/* Section 1: Interactive Pomodoro Chronomètre */}
          <div className="flex-1 md:flex-[1.2] p-6 sm:p-8 md:p-10 md:border-r border-slate-200/20 flex flex-col justify-start">
            <TimerSection
              mode={mode}
              setMode={handleModeChange}
              timeLeft={timeLeft}
              initialTimeForMode={initialTimeForMode}
              resetTimer={resetTimer}
              isRunning={isRunning}
              setIsRunning={setIsRunning}
              config={config}
              updateConfig={updateConfig}
              soundEnabled={soundEnabled}
              setSoundEnabled={setSoundEnabled}
              activeTaskText={activeTaskText}
            />
          </div>

          {/* Section 2: Task Checklists */}
          <div className="flex-1 md:flex-[0.8] p-6 sm:p-8 md:p-10 bg-white/10 flex flex-col justify-between">
            <TaskSection
              tasks={tasks}
              addTask={handleAddTask}
              toggleComplete={handleToggleComplete}
              deleteTask={handleDeleteTask}
              focusTaskId={focusTaskId}
              setFocusTaskId={setFocusTaskId}
              soundEnabled={soundEnabled}
            />
          </div>
        </motion.div>

        {/* Dynamic motivational alert banner below cards */}
        <motion.div
          animate={{ opacity: 1 }}
          className="mt-6 p-4 rounded-2xl bg-white/45 border border-white/60 blur-none flex items-start gap-3 shadow-md glass-panel"
        >
          <div className="p-2 rounded-xl bg-indigo-50/80 text-indigo-500 shrink-0 border border-indigo-100/50">
            <Trophy className="h-4.5 w-4.5" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">FocusFlow Assistant</p>
            <p className="text-xs text-slate-600 leading-relaxed font-medium">
              {motivationalMessage}
            </p>
          </div>
        </motion.div>

      </div>

      {/* Footer credits and statistics */}
      <footer className="w-full text-center py-6 text-[11px] text-slate-400 font-medium relative z-15 border-t border-slate-100 bg-white/30 backdrop-blur-sm">
        <div className="max-w-4xl lg:max-w-5xl mx-auto px-4 flex justify-between items-center">
          <span>FocusFlow &copy; 2026</span>
          <div className="flex items-center gap-1">
            <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>Sauvegarde Locale Activée</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
