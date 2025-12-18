
// Add missing React import to fix "Cannot find namespace 'React'"
import React from 'react';

export type UnitId = 'unit1' | 'unit2' | 'unit3' | 'unit4' | 'unit5';
export type Screen = 'home' | 'study' | 'level_select' | 'quiz' | 'mistakes';

export interface UserProfile {
  level: number;
  exp: number;
  maxExp: number;
  coins: number;
  totalSolved: number;
  achievements: string[];
  bestCombo: number;
  dailyProgress: number; // 今天做的题目数量
  lastActive: string;    // YYYY-MM-DD
}

export interface LevelConfig {
  label: string;
  max: number;
  color: string;
  border: string;
  desc: string;
}

export interface UnitInfo {
  id: UnitId;
  title: string;
  icon: React.ReactNode;
  color: string;
  btnBg: string;
}

export interface Question {
  type: 'choice' | 'input';
  question: string;
  answer: string;
  options: string[];
  explanation?: string;
}

export interface Mistake {
  id: string;
  unit: UnitId;
  level: number;
  data: Question;
  timestamp: number;
}

export interface StudyNote {
  points: string[];
  examples: { q: string; a: string }[];
}
