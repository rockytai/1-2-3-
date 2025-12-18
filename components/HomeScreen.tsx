
import React from 'react';
import { BookMarked, Trophy, ArrowRight, GraduationCap, PlayCircle, Star, Coins, Zap, CheckCircle2, Medal, Flame } from 'lucide-react';
import { Screen, UnitId, UserProfile } from '../types';
import { UNIT_INFO, getLevelTitle } from '../constants';

interface HomeScreenProps {
  onNavigate: (screen: Screen, unit?: UnitId) => void;
  mistakeCount: number;
  userProfile: UserProfile;
}

const HomeScreen: React.FC<HomeScreenProps> = ({ onNavigate, mistakeCount, userProfile }) => {
  const expPercentage = (userProfile.exp / userProfile.maxExp) * 100;
  const dailyGoal = 10;
  const dailyPercentage = Math.min((userProfile.dailyProgress / dailyGoal) * 100, 100);

  return (
    <div className="max-w-7xl mx-auto p-6 md:p-10 animate-fadeIn">
      {/* Top Stats Bar */}
      <div className="flex flex-wrap items-center gap-4 md:gap-8 mb-8 bg-white p-4 md:p-6 rounded-[2.5rem] shadow-xl border border-slate-100">
        <div className="flex items-center gap-3 bg-blue-50 px-4 py-2 rounded-2xl border border-blue-100">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white font-black text-lg shadow-lg">
            {userProfile.level}
          </div>
          <div>
            <div className="text-[10px] font-black text-blue-400 uppercase tracking-widest leading-none mb-1">LEVEL</div>
            <div className="font-bold text-slate-700 leading-none">{getLevelTitle(userProfile.level)}</div>
          </div>
        </div>

        <div className="flex-1 min-w-[200px]">
          <div className="flex justify-between items-center mb-1.5">
            <span className="text-[10px] font-black text-slate-400 flex items-center gap-1 uppercase tracking-widest">
              <Zap size={12} className="text-blue-500 fill-blue-500" /> EXP Progress
            </span>
            <span className="text-[10px] font-black text-blue-600">{userProfile.exp} / {userProfile.maxExp}</span>
          </div>
          <div className={`h-4 bg-slate-100 rounded-full overflow-hidden border border-slate-200 p-0.5 ${expPercentage > 80 ? 'animate-expGlow' : ''}`}>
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
          className="group relative flex items-center gap-3 bg-slate-900 px-6 py-2.5 rounded-2xl border border-slate-800 hover:bg-black transition-all active:scale-95 shadow-lg shadow-slate-200"
        >
          <BookMarked className="text-blue-400" size={20} />
          <span className="font-bold text-white">错题本</span>
          {mistakeCount > 0 && (
            <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] font-black w-6 h-6 rounded-full flex items-center justify-center border-2 border-white shadow-lg animate-bounce">
              {mistakeCount}
            </span>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left Content (Missions & Units) */}
        <div className="lg:col-span-8 space-y-10">
          {/* Daily Quest */}
          <div className="bg-gradient-to-br from-indigo-600 to-blue-700 p-8 rounded-[3rem] text-white shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8 opacity-10 rotate-12">
               <CheckCircle2 size={120} />
            </div>
            <div className="relative z-10">
               <div className="flex justify-between items-center mb-6">
                 <div>
                   <h3 className="text-2xl font-black flex items-center gap-2">今日探险目标</h3>
                   <p className="text-indigo-100 font-medium">完成目标即可领取额外奖励</p>
                 </div>
                 <div className="bg-white/20 backdrop-blur-md px-4 py-2 rounded-2xl font-black">
                   {userProfile.dailyProgress} / {dailyGoal}
                 </div>
               </div>
               
               <div className="space-y-4">
                 <div className="bg-white/10 p-5 rounded-2xl border border-white/10 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                       <div className={`w-8 h-8 rounded-full flex items-center justify-center ${userProfile.dailyProgress >= 10 ? 'bg-green-400' : 'bg-white/20'}`}>
                         {userProfile.dailyProgress >= 10 ? <CheckCircle2 size={18} /> : <div className="w-2 h-2 bg-white rounded-full"/>}
                       </div>
                       <span className="font-bold">解决 10 个数学问题</span>
                    </div>
                    <div className="flex items-center gap-2 text-yellow-400 font-black">
                       <Zap size={14}/> +200 <Coins size={14}/> +50
                    </div>
                 </div>
                 
                 <div className="h-3 bg-white/20 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-green-400 transition-all duration-700"
                      style={{ width: `${dailyPercentage}%` }}
                    />
                 </div>
               </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
            {Object.values(UNIT_INFO).map((unit) => (
              <UnitCard 
                key={unit.id}
                unit={unit}
                onStudy={() => onNavigate('study', unit.id)}
                onQuiz={() => onNavigate('level_select', unit.id)}
              />
            ))}
          </div>
        </div>

        {/* Right Content (Achievements & Stats) */}
        <div className="lg:col-span-4 space-y-8">
           <div className="bg-white p-8 rounded-[3rem] shadow-xl border border-slate-100">
             <h3 className="text-xl font-black text-slate-800 flex items-center gap-2 mb-8">
               <Medal className="text-blue-600" size={24} /> 勋章陈列室
             </h3>
             
             <div className="grid grid-cols-2 gap-6">
                <AchievementBox 
                  icon={<Flame className="text-orange-500" />} 
                  title="最佳连击" 
                  value={`${userProfile.bestCombo}x`}
                  unlocked={userProfile.bestCombo > 0}
                />
                <AchievementBox 
                  icon={<Trophy className="text-yellow-600" />} 
                  title="奥数宗师" 
                  value={`Lv.${userProfile.level}`}
                  unlocked={userProfile.level >= 5}
                />
                <AchievementBox 
                  icon={<Coins className="text-yellow-500" />} 
                  title="千金之躯" 
                  value={`${userProfile.coins}`}
                  unlocked={userProfile.coins >= 1000}
                />
                <AchievementBox 
                  icon={<GraduationCap className="text-blue-500" />} 
                  title="勤奋学者" 
                  value={`${userProfile.totalSolved}`}
                  unlocked={userProfile.totalSolved >= 50}
                />
             </div>
           </div>

           <div className="bg-white p-8 rounded-[3rem] shadow-xl border border-slate-100 text-center">
              <div className="text-slate-400 font-black text-xs uppercase tracking-widest mb-2">成长格言</div>
              <p className="text-slate-600 italic font-medium">"数学是思维的体操，每一道题都是在让大脑更强壮！"</p>
           </div>
        </div>
      </div>
    </div>
  );
};

const AchievementBox: React.FC<{ icon: React.ReactNode, title: string, value: string, unlocked: boolean }> = ({ icon, title, value, unlocked }) => (
  <div className={`p-5 rounded-[2rem] border-2 transition-all ${unlocked ? 'bg-slate-50 border-slate-100' : 'bg-slate-100/50 border-dashed border-slate-200 grayscale'}`}>
    <div className="mb-3">{icon}</div>
    <div className="text-[10px] font-black text-slate-400 uppercase tracking-tighter mb-1">{title}</div>
    <div className="text-lg font-black text-slate-800">{value}</div>
  </div>
);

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
