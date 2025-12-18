
import React from 'react';
import { BookMarked, Trophy, ArrowRight, GraduationCap, PlayCircle, Star, Coins, Zap } from 'lucide-react';
import { Screen, UnitId, UserProfile } from '../types';
import { UNIT_INFO } from '../constants';

interface HomeScreenProps {
  onNavigate: (screen: Screen, unit?: UnitId) => void;
  mistakeCount: number;
  userProfile: UserProfile;
}

const HomeScreen: React.FC<HomeScreenProps> = ({ onNavigate, mistakeCount, userProfile }) => {
  const expPercentage = (userProfile.exp / userProfile.maxExp) * 100;

  return (
    <div className="max-w-7xl mx-auto p-6 md:p-10 animate-fadeIn">
      {/* Mobile-Game Stats Bar */}
      <div className="flex flex-wrap items-center gap-4 md:gap-8 mb-12 bg-white p-4 md:p-6 rounded-[2rem] shadow-lg border border-slate-100">
        <div className="flex items-center gap-3 bg-blue-50 px-4 py-2 rounded-2xl border border-blue-100">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white font-black text-lg shadow-lg">
            {userProfile.level}
          </div>
          <div>
            <div className="text-[10px] font-black text-blue-400 uppercase tracking-widest">LEVEL</div>
            <div className="font-bold text-slate-700">新手学徒</div>
          </div>
        </div>

        <div className="flex-1 min-w-[200px]">
          <div className="flex justify-between items-center mb-1">
            <span className="text-xs font-black text-slate-400 flex items-center gap-1 uppercase tracking-wider">
              <Zap size={12} className="text-yellow-500 fill-yellow-500" /> EXP Progress
            </span>
            <span className="text-xs font-bold text-slate-500">{userProfile.exp} / {userProfile.maxExp}</span>
          </div>
          <div className="h-4 bg-slate-100 rounded-full overflow-hidden border border-slate-200 p-0.5">
            <div 
              className="h-full bg-gradient-to-r from-blue-400 to-blue-600 rounded-full transition-all duration-1000 ease-out"
              style={{ width: `${expPercentage}%` }}
            />
          </div>
        </div>

        <div className="flex items-center gap-3 bg-yellow-50 px-5 py-2 rounded-2xl border border-yellow-100 shadow-sm">
          <Coins className="text-yellow-500" size={24} />
          <div className="text-xl font-black text-yellow-700">{userProfile.coins}</div>
        </div>

        <button 
          onClick={() => onNavigate('mistakes')}
          className="ml-auto group relative flex items-center gap-3 bg-orange-50 px-4 py-2 rounded-2xl border border-orange-100 hover:bg-orange-100 transition-all active:scale-95"
        >
          <BookMarked className="text-orange-600" size={20} />
          <span className="font-bold text-orange-700">错题本</span>
          {mistakeCount > 0 && (
            <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] font-black w-6 h-6 rounded-full flex items-center justify-center border-2 border-white shadow-lg animate-bounce">
              {mistakeCount}
            </span>
          )}
        </button>
      </div>

      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-16 gap-8">
        <div>
          <h1 className="text-5xl md:text-6xl font-black text-slate-900 tracking-tight leading-none mb-4">
            数学大师 <span className="text-blue-600">探险学院</span>
          </h1>
          <p className="text-slate-500 text-xl max-w-lg">每个单元都是一次新的探险，准备好赚取经验和金币了吗？</p>
        </div>
        
        <div className="hidden lg:block relative group">
           <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-[3rem] blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
           <div className="relative bg-white p-8 rounded-[2.5rem] border border-slate-100 flex items-center gap-6 shadow-xl">
              <div className="bg-yellow-100 p-4 rounded-3xl">
                <Trophy className="text-yellow-600" size={32} />
              </div>
              <div>
                <div className="text-slate-400 font-bold text-xs uppercase tracking-widest">成就进度</div>
                <div className="text-slate-800 font-black text-xl">已解决 {userProfile.totalSolved} 题</div>
              </div>
           </div>
        </div>
      </div>

      {/* Grid of Units */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-8">
        {Object.values(UNIT_INFO).map((unit) => (
          <UnitCard 
            key={unit.id}
            unit={unit}
            onStudy={() => onNavigate('study', unit.id)}
            onQuiz={() => onNavigate('level_select', unit.id)}
          />
        ))}
      </div>

      {/* Footer Info */}
      <div className="mt-20 glass-card p-10 rounded-[3rem] text-center border-dashed border-2 border-slate-200">
        <h3 className="text-2xl font-bold text-slate-800 mb-2">成长之路，永无止境</h3>
        <p className="text-slate-500 mb-8 max-w-md mx-auto">答对题目可获得 <span className="text-blue-600 font-black">+20 EXP</span> 和 <span className="text-yellow-600 font-black">+10 金币</span>。加油升级吧！</p>
        <div className="flex flex-wrap justify-center gap-4">
          <div className="flex items-center gap-2 px-4 py-2 bg-green-50 text-green-700 rounded-full text-sm font-bold border border-green-100">
            ✓ 阶梯式难度
          </div>
          <div className="flex items-center gap-2 px-4 py-2 bg-purple-50 text-purple-700 rounded-full text-sm font-bold border border-purple-100">
            ✓ 自动存档
          </div>
          <div className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 rounded-full text-sm font-bold border border-blue-100">
            ✓ 智慧辅导
          </div>
        </div>
      </div>
    </div>
  );
};

const UnitCard: React.FC<{ unit: any; onStudy: () => void; onQuiz: () => void }> = ({ unit, onStudy, onQuiz }) => {
  return (
    <div className={`flex flex-col p-8 rounded-[2.5rem] border-2 border-slate-100 shadow-sm transition-all hover:shadow-2xl hover:-translate-y-2 h-full group bg-white`}>
      <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-6 shadow-inner ${unit.btnBg} text-white group-hover:rotate-6 transition-transform`}>
        {unit.icon}
      </div>
      <h3 className="text-2xl font-bold mb-8 text-slate-800 leading-tight">{unit.title}</h3>
      <div className="mt-auto space-y-3">
        <button 
          onClick={onStudy}
          className="w-full flex items-center justify-center gap-2 py-3 bg-slate-50 rounded-2xl text-sm font-bold text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition active:scale-95"
        >
          <GraduationCap size={18} /> 教学笔记
        </button>
        <button 
          onClick={onQuiz}
          className={`w-full flex items-center justify-center gap-2 py-4 ${unit.btnBg} text-white rounded-2xl text-base font-black hover:opacity-95 transition shadow-lg shadow-black/10 active:scale-95`}
        >
          <PlayCircle size={20} /> 进入挑战
        </button>
      </div>
    </div>
  );
};

export default HomeScreen;
