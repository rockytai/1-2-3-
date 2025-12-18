
import React from 'react';
import { ArrowLeft, ChevronRight, Target } from 'lucide-react';
import { UnitId } from '../types';
import { LEVEL_CONFIGS, UNIT_INFO } from '../constants';

interface LevelSelectorProps {
  unit: UnitId;
  onBack: () => void;
  onSelect: (level: number) => void;
}

const LevelSelector: React.FC<LevelSelectorProps> = ({ unit, onBack, onSelect }) => {
  return (
    <div className="max-w-4xl mx-auto p-6 md:p-10 animate-fadeIn">
      <button 
        onClick={onBack} 
        className="flex items-center gap-3 text-slate-400 mb-10 hover:text-slate-800 font-bold transition-all group"
      >
        <div className="bg-white p-2 rounded-xl shadow-sm border border-slate-100 group-hover:scale-110 transition-transform">
          <ArrowLeft size={20} />
        </div>
        放弃选择
      </button>

      <div className="text-center mb-16">
        <div className="inline-block p-4 bg-white rounded-3xl shadow-lg border border-slate-100 mb-6 animate-bounce-subtle">
           {UNIT_INFO[unit].icon}
        </div>
        <h2 className="text-4xl font-black text-slate-900 tracking-tight">请选择挑战等级</h2>
        <p className="text-slate-500 mt-3 text-lg">当前单元：<span className="font-bold text-blue-600 underline underline-offset-4">{UNIT_INFO[unit].title}</span></p>
      </div>

      <div className="grid grid-cols-1 gap-6 max-w-2xl mx-auto">
        {[1, 2, 3].map(lvl => (
          <button 
            key={lvl} 
            onClick={() => onSelect(lvl)} 
            className="group relative flex items-center justify-between p-8 bg-white border-2 border-slate-100 rounded-[2.5rem] hover:border-blue-500 hover:shadow-2xl transition-all active:scale-[0.98] text-left"
          >
            <div className="flex items-center gap-6">
              <div className={`w-20 h-20 rounded-3xl flex items-center justify-center text-white font-black text-3xl shadow-xl transition-transform group-hover:rotate-6 ${LEVEL_CONFIGS[lvl].color}`}>
                {lvl}
              </div>
              <div>
                <div className="font-black text-2xl text-slate-800 mb-1">{LEVEL_CONFIGS[lvl].label}</div>
                <div className="flex items-center gap-2 px-3 py-1 bg-slate-50 rounded-full text-slate-500 text-sm font-bold border border-slate-100 group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
                  <Target size={14} /> {LEVEL_CONFIGS[lvl].desc}
                </div>
              </div>
            </div>
            <div className="bg-slate-50 p-4 rounded-2xl text-slate-300 group-hover:bg-blue-500 group-hover:text-white transition-all">
              <ChevronRight size={24} />
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

export default LevelSelector;
