
import React from 'react';
import { 
  BookOpen, BarChart3, Calculator, LayoutList, PlayCircle 
} from 'lucide-react';
import { LevelConfig, UnitInfo, UnitId } from './types';

export const LEVEL_CONFIGS: Record<number, LevelConfig> = {
  1: { label: '等级一', max: 100, color: 'bg-blue-500', border: 'border-blue-200', desc: '100 以内' },
  2: { label: '等级二', max: 1000, color: 'bg-purple-500', border: 'border-purple-200', desc: '1000 以内' },
  3: { label: '等级三', max: 10000, color: 'bg-pink-500', border: 'border-pink-200', desc: '10000 以内' }
};

export const UNIT_INFO: Record<UnitId, UnitInfo> = {
  unit1: { id: 'unit1', title: '读数与写数', icon: <BookOpen />, color: 'blue', btnBg: 'bg-blue-600' },
  unit2: { id: 'unit2', title: '数位数值分析', icon: <BarChart3 />, color: 'purple', btnBg: 'bg-purple-600' },
  unit3: { id: 'unit3', title: '估算与近似值', icon: <Calculator />, color: 'orange', btnBg: 'bg-orange-600' },
  unit4: { id: 'unit4', title: '排列数目', icon: <LayoutList />, color: 'pink', btnBg: 'bg-pink-600' },
  unit5: { id: 'unit5', title: '数列的规律', icon: <PlayCircle />, color: 'indigo', btnBg: 'bg-indigo-600' }
};

export const LEVEL_TITLES = [
  "数学学徒", "运算新手", "逻辑小兵", "几何探险者", "代数骑士", 
  "算术精英", "方程专家", "数学大师", "真理追寻者", "奥数宗师"
];

export const getLevelTitle = (level: number) => {
  const index = Math.min(Math.floor((level - 1) / 2), LEVEL_TITLES.length - 1);
  return LEVEL_TITLES[index];
};
