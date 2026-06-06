/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Task {
  id: string;
  text: string;
  completed: boolean;
  createdAt: number;
}

export type TimerMode = 'focus' | 'shortBreak' | 'longBreak';

export interface TimerConfig {
  focus: number;       // in minutes
  shortBreak: number;  // in minutes
  longBreak: number;   // in minutes
}
