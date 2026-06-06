/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Play, Pause, RotateCcw, Volume2, VolumeX, Sliders, Brain, Coffee, Sunset } from 'lucide-react';
import { TimerMode, TimerConfig } from '../types';
import { playChime } from '../utils/audio';

interface TimerSectionProps {
  mode: TimerMode;
  setMode: (mode: TimerMode) => void;
  timeLeft: number;
  initialTimeForMode: (m: TimerMode) => number;
  resetTimer: () => void;
  isRunning: boolean;
  setIsRunning: (running: boolean) => void;
  config: TimerConfig;
  updateConfig: (key: keyof TimerConfig, val: number) => void;
  soundEnabled: boolean;
  setSoundEnabled: (enabled: boolean) => void;
  activeTaskText: string | null;
}

export default function TimerSection({
  mode,
  setMode,
  timeLeft,
  initialTimeForMode,
  resetTimer,
  isRunning,
  setIsRunning,
  config,
  updateConfig,
  soundEnabled,
  setSoundEnabled,
  activeTaskText,
}: TimerSectionProps) {
  const [showSettings, setShowSettings] = useState(false);

  // Format seconds to MM:SS
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Sound triggering button action
  const handleToggleSound = () => {
    const nextVal = !soundEnabled;
    setSoundEnabled(nextVal);
    if (nextVal) {
      playChime('click');
    }
  };

  // Mode changer
  const handleModeChange = (newMode: TimerMode) => {
    if (soundEnabled) playChime('switch');
    setMode(newMode);
  };

  // Controls
  const togglePlay = () => {
    if (soundEnabled) playChime('click');
    setIsRunning(!isRunning);
  };

  const handleReset = () => {
    if (soundEnabled) playChime('click');
    resetTimer();
  };

  // Calculate SVG progress ring percentage
  const totalDuration = initialTimeForMode(mode);
  const progressPercent = totalDuration > 0 ? (timeLeft / totalDuration) * 100 : 0;
  
  // SVG Stroke properties
  const radius = 100;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progressPercent / 100) * circumference;

  // Configuration adjust handlers
  const handleConfigChange = (key: keyof TimerConfig, increment: boolean) => {
    const current = config[key];
    const step = 1;
    const minVal = 1;
    const maxVal = 99;
    const nextVal = increment ? current + step : current - step;
    if (nextVal >= minVal && nextVal <= maxVal) {
      if (soundEnabled) playChime('click');
      updateConfig(key, nextVal);
    }
  };

  return (
    <div className="w-full flex flex-col items-center">
      {/* Top Controls: Sound Toggle & Settings Sliders Toggle */}
      <div className="w-full flex justify-between items-center mb-6 px-1">
        <button
          onClick={handleToggleSound}
          className="p-2 sm:p-2.5 rounded-full text-slate-600 hover:text-slate-800 focus:outline-none transition-colors glass-button"
          aria-label={soundEnabled ? "Désactiver le son" : "Activer le son"}
          id="btn-sound-toggle"
        >
          {soundEnabled ? (
            <Volume2 className="h-4.5 w-4.5 text-indigo-600" />
          ) : (
            <VolumeX className="h-4.5 w-4.5 text-slate-400" />
          )}
        </button>

        <span className="text-xs font-semibold tracking-wide text-indigo-800 uppercase bg-indigo-50/50 px-3 py-1 rounded-full border border-indigo-100/40">
          FocusFlow
        </span>

        <button
          onClick={() => {
            if (soundEnabled) playChime('click');
            setShowSettings(!showSettings);
          }}
          className={`p-2 sm:p-2.5 rounded-full focus:outline-none transition-all glass-button ${
            showSettings ? 'bg-indigo-100/80 text-indigo-700 border-indigo-200' : 'text-slate-600 hover:text-slate-800'
          }`}
          aria-label="Configuration"
          id="btn-config-toggle"
        >
          <Sliders className="h-4.5 w-4.5" />
        </button>
      </div>

      {/* Mode Switches */}
      <div className="mode-selector flex w-full p-1 rounded-full border border-white/20 mb-8 bg-white/20 gap-1">
        <button
          onClick={() => handleModeChange('focus')}
          className={`btn-mode flex items-center justify-center gap-1.5 py-2 px-3 grow text-xs sm:text-xs font-semibold transition-all rounded-full ${
            mode === 'focus'
              ? 'active bg-indigo-600 text-white shadow-lg shadow-indigo-500/25'
              : 'text-slate-500 hover:text-slate-800'
          }`}
          id="btn-mode-focus"
        >
          <Brain className="h-3.5 w-3.5 shrink-0" />
          <span>Focus</span>
        </button>
        <button
          onClick={() => handleModeChange('shortBreak')}
          className={`btn-mode flex items-center justify-center gap-1.5 py-2 px-3 grow text-xs sm:text-xs font-semibold transition-all rounded-full ${
            mode === 'shortBreak'
              ? 'active bg-emerald-600 text-white shadow-lg shadow-emerald-500/25'
              : 'text-slate-500 hover:text-slate-800'
          }`}
          id="btn-mode-short"
        >
          <Coffee className="h-3.5 w-3.5 shrink-0" />
          <span>Pause courte</span>
        </button>
        <button
          onClick={() => handleModeChange('longBreak')}
          className={`btn-mode flex items-center justify-center gap-1.5 py-2 px-3 grow text-xs sm:text-xs font-semibold transition-all rounded-full ${
            mode === 'longBreak'
              ? 'active bg-blue-600 text-white shadow-lg shadow-blue-500/25'
              : 'text-slate-500 hover:text-slate-800'
          }`}
          id="btn-mode-long"
        >
          <Sunset className="h-3.5 w-3.5 shrink-0" />
          <span>Pause longue</span>
        </button>
      </div>

      {/* Settings Panel (AnimatePresence) */}
      <AnimatePresence mode="popLayout">
        {showSettings && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden w-full mb-6"
          >
            <div className="bg-indigo-50/40 border border-indigo-100/50 rounded-xl p-4 flex flex-col gap-3.5">
              <h3 className="text-xs font-bold text-indigo-900 tracking-wider uppercase mb-1">
                Ajuster les durées (minutes)
              </h3>
              <div className="grid grid-cols-3 gap-2.5">
                {/* Focus Config */}
                <div className="flex flex-col items-center bg-white/60 p-2.5 rounded-lg border border-indigo-100/30">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-indigo-600/80 mb-1">Focus</span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleConfigChange('focus', false)}
                      className="w-6 h-6 rounded-full flex items-center justify-center bg-indigo-50 text-indigo-700 hover:bg-indigo-100 text-xs active:scale-95"
                    >
                      -
                    </button>
                    <span className="font-mono font-bold text-sm text-slate-800 w-5 text-center">{config.focus}</span>
                    <button
                      onClick={() => handleConfigChange('focus', true)}
                      className="w-6 h-6 rounded-full flex items-center justify-center bg-indigo-50 text-indigo-700 hover:bg-indigo-100 text-xs active:scale-95"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Short Break Config */}
                <div className="flex flex-col items-center bg-white/60 p-2.5 rounded-lg border border-indigo-100/30">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-emerald-600/80 mb-1">Pause C.</span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleConfigChange('shortBreak', false)}
                      className="w-6 h-6 rounded-full flex items-center justify-center bg-emerald-50/60 text-emerald-700 hover:bg-emerald-100/60 text-xs active:scale-95"
                    >
                      -
                    </button>
                    <span className="font-mono font-bold text-sm text-slate-800 w-5 text-center">{config.shortBreak}</span>
                    <button
                      onClick={() => handleConfigChange('shortBreak', true)}
                      className="w-6 h-6 rounded-full flex items-center justify-center bg-emerald-50/60 text-emerald-700 hover:bg-emerald-100/60 text-xs active:scale-95"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Long Break Config */}
                <div className="flex flex-col items-center bg-white/60 p-2.5 rounded-lg border border-indigo-100/30">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-blue-600/80 mb-1">Pause L.</span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleConfigChange('longBreak', false)}
                      className="w-6 h-6 rounded-full flex items-center justify-center bg-blue-50/60 text-blue-700 hover:bg-blue-100/60 text-xs active:scale-95"
                    >
                      -
                    </button>
                    <span className="font-mono font-bold text-sm text-slate-800 w-5 text-center">{config.longBreak}</span>
                    <button
                      onClick={() => handleConfigChange('longBreak', true)}
                      className="w-6 h-6 rounded-full flex items-center justify-center bg-blue-50/60 text-blue-700 hover:bg-blue-100/60 text-xs active:scale-95"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dynamic Circular Timer Display */}
      <div className="relative flex items-center justify-center w-60 h-60 md:w-64 md:h-64 mb-6">
        {/* Animated Background Ring glow depending on mode */}
        <div className={`absolute inset-3 rounded-full blur-xl opacity-20 transition-all duration-1000 ${
          mode === 'focus' ? 'bg-indigo-600' : mode === 'shortBreak' ? 'bg-emerald-500' : 'bg-blue-500'
        }`} />

        {/* Outer Circular SVG progress */}
        <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 220 220">
          {/* Static background track */}
          <circle
            cx="110"
            cy="110"
            r={radius}
            className="stroke-slate-200/50 fill-none"
            strokeWidth="3.5"
          />
          {/* Dynamic colored progress track */}
          <motion.circle
            cx="110"
            cy="110"
            r={radius}
            className={`fill-none transition-colors duration-1000 ${
              mode === 'focus'
                ? 'stroke-indigo-550'
                : mode === 'shortBreak'
                ? 'stroke-emerald-500'
                : 'stroke-blue-550'
            }`}
            strokeWidth="4"
            strokeLinecap="round"
            style={{
              strokeDasharray: circumference,
            }}
            animate={{
              strokeDashoffset: strokeDashoffset
            }}
            transition={{ duration: 0.1, ease: 'linear' }}
          />
        </svg>

        {/* Counter texts */}
        <div className="absolute inset-0 flex flex-col justify-center items-center text-center">
          <span className="text-[10px] tracking-widest font-bold uppercase text-slate-400 select-none mb-1">
            {mode === 'focus' ? 'Session Focus' : mode === 'shortBreak' ? 'Pause Courte' : 'Pause Longue'}
          </span>
          <span className="text-5xl md:text-6xl font-extralight tracking-tighter text-slate-800 leading-none mb-2 select-none font-sans">
            {formatTime(timeLeft)}
          </span>
          <div className="h-6 flex items-center justify-center max-w-[170px] px-2 overflow-hidden text-ellipsis whitespace-nowrap">
            {activeTaskText ? (
              <span className="text-xs font-semibold text-indigo-600/80 bg-indigo-50/50 border border-indigo-100/40 rounded-full px-2 py-0.5 animate-pulse truncate">
                🎯 {activeTaskText}
              </span>
            ) : (
              <span className="text-xs font-semibold text-slate-400">
                Aucune tâche active
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Control Buttons */}
      <div className="flex items-center gap-5 mb-2">
        <button
          onClick={handleReset}
          className="w-12 h-12 rounded-full border border-slate-200/80 bg-white/55 text-slate-500 hover:text-slate-800 hover:bg-white/80 hover:scale-105 active:scale-95 transition-all flex items-center justify-center shadow-sm"
          title="Réinitialiser"
          id="btn-timer-reset"
        >
          <RotateCcw className="h-4.5 w-4.5" />
        </button>

        <button
          onClick={togglePlay}
          className={`w-[72px] h-[72px] rounded-full flex items-center justify-center hover:scale-105 active:scale-95 shadow-lg shadow-indigo-500/15 transition-all text-white ${
            isRunning
              ? 'bg-slate-800 hover:bg-slate-900 shadow-slate-500/15'
              : mode === 'focus'
              ? 'bg-indigo-600 hover:bg-indigo-700'
              : mode === 'shortBreak'
              ? 'bg-emerald-600 hover:bg-emerald-700'
              : 'bg-blue-600 hover:bg-blue-700'
          }`}
          id="btn-timer-toggle"
          title={isRunning ? "Mettre en pause" : "Démarrer"}
        >
          {isRunning ? (
            <Pause className="h-6 w-6 stroke-[2.5]" />
          ) : (
            <Play className="h-6 w-6 fill-current stroke-[2.5] ml-0.5" />
          )}
        </button>
      </div>
    </div>
  );
}
