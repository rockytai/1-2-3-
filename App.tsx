
import React, { useState, useEffect } from 'react';
import { Screen, UnitId, Mistake, UserProfile } from './types';
import HomeScreen from './components/HomeScreen';
import StudyNotes from './components/StudyNotes';
import LevelSelector from './components/LevelSelector';
import QuizSession from './components/QuizSession';
import MistakeBank from './components/MistakeBank';
import AITutor from './components/AITutor';
import { sounds } from './utils/audioUtils';
import { getLevelTitle } from './constants';
import { Trophy, Star, Sparkles, X } from 'lucide-react';

const INITIAL_PROFILE: UserProfile = {
  level: 1,
  exp: 0,
  maxExp: 100,
  coins: 0,
  totalSolved: 0,
  achievements: [],
  bestCombo: 0,
  dailyProgress: 0,
  lastActive: new Date().toISOString().split('T')[0]
};

const App: React.FC = () => {
  const [activeScreen, setActiveScreen] = useState<Screen>('home');
  const [selectedUnit, setSelectedUnit] = useState<UnitId | null>(null);
  const [selectedLevel, setSelectedLevel] = useState<number | null>(null);
  const [mistakes, setMistakes] = useState<Mistake[]>([]);
  const [userProfile, setUserProfile] = useState<UserProfile>(INITIAL_PROFILE);
  const [levelUpData, setLevelUpData] = useState<{show: boolean; oldLevel: number; newLevel: number}>({show: false, oldLevel: 1, newLevel: 1});

  useEffect(() => {
    const savedMistakes = localStorage.getItem('math_master_mistakes_v7');
    if (savedMistakes) setMistakes(JSON.parse(savedMistakes));

    const savedProfile = localStorage.getItem('math_master_profile_v7');
    if (savedProfile) {
      const parsed = JSON.parse(savedProfile);
      const today = new Date().toISOString().split('T')[0];
      // 检查是否是新的一天
      if (parsed.lastActive !== today) {
        parsed.dailyProgress = 0;
        parsed.lastActive = today;
      }
      setUserProfile(parsed);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('math_master_mistakes_v7', JSON.stringify(mistakes));
  }, [mistakes]);

  useEffect(() => {
    localStorage.setItem('math_master_profile_v7', JSON.stringify(userProfile));
  }, [userProfile]);

  const updateProfile = (expGain: number, coinGain: number, comboStreak: number = 0) => {
    setUserProfile(prev => {
      let newExp = prev.exp + expGain;
      let newLevel = prev.level;
      let newMaxExp = prev.maxExp;
      let leveledUp = false;
      
      while (newExp >= newMaxExp) {
        newExp -= newMaxExp;
        newLevel += 1;
        newMaxExp = Math.floor(newMaxExp * 1.2);
        leveledUp = true;
      }

      if (leveledUp) {
        sounds.levelUp();
        setLevelUpData({ show: true, oldLevel: prev.level, newLevel });
      }

      const newAchievements = [...prev.achievements];
      if (newLevel >= 5 && !newAchievements.includes('master')) newAchievements.push('master');
      if (prev.coins + coinGain >= 1000 && !newAchievements.includes('rich')) newAchievements.push('rich');

      return {
        ...prev,
        level: newLevel,
        exp: newExp,
        maxExp: newMaxExp,
        coins: prev.coins + coinGain,
        totalSolved: prev.totalSolved + 1,
        dailyProgress: prev.dailyProgress + 1,
        bestCombo: Math.max(prev.bestCombo, comboStreak),
        achievements: newAchievements
      };
    });
  };

  const navigateTo = (screen: Screen, unit?: UnitId, level?: number) => {
    sounds.click();
    if (unit) setSelectedUnit(unit);
    if (level) setSelectedLevel(level);
    setActiveScreen(screen);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Fix: Added addMistake function to manage adding new errors to the bank
  const addMistake = (item: Omit<Mistake, 'id'>) => {
    const newMistake: Mistake = {
      ...item,
      id: Math.random().toString(36).substring(2, 9)
    };
    setMistakes(prev => [newMistake, ...prev]);
  };

  // Fix: Added removeMistake function to handle clearing or deleting mistake entries
  const removeMistake = (id: string) => {
    setMistakes(prev => prev.filter(m => m.id !== id));
  };

  const renderScreen = () => {
    switch (activeScreen) {
      case 'home':
        return <HomeScreen onNavigate={navigateTo} mistakeCount={mistakes.length} userProfile={userProfile} />;
      case 'study':
        return selectedUnit ? (
          <StudyNotes 
            unit={selectedUnit} 
            onBack={() => navigateTo('home')} 
            onStartQuiz={() => navigateTo('level_select')} 
          />
        ) : null;
      case 'level_select':
        return selectedUnit ? (
          <LevelSelector 
            unit={selectedUnit} 
            onBack={() => navigateTo('home')} 
            onSelect={(level) => navigateTo('quiz', selectedUnit, level)} 
          />
        ) : null;
      case 'quiz':
        return selectedUnit && selectedLevel ? (
          <QuizSession 
            unit={selectedUnit} 
            level={selectedLevel} 
            onBack={() => navigateTo('level_select')} 
            onComplete={() => navigateTo('home')}
            addMistake={addMistake}
            onEarnRewards={updateProfile}
          />
        ) : null;
      case 'mistakes':
        return <MistakeBank mistakes={mistakes} onBack={() => navigateTo('home')} onCorrect={removeMistake} />;
      default:
        return <HomeScreen onNavigate={navigateTo} mistakeCount={mistakes.length} userProfile={userProfile} />;
    }
  };

  return (
    <div className="min-h-screen pb-12 transition-colors duration-500">
      {renderScreen()}
      <AITutor />

      {/* Level Up Celebration Modal */}
      {levelUpData.show && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-slate-900/90 backdrop-blur-xl animate-fadeInShort">
          <div className="relative bg-white w-full max-w-md rounded-[4rem] p-12 text-center shadow-2xl animate-scaleIn ring-8 ring-blue-500/20">
            <div className="absolute -top-16 left-1/2 -translate-x-1/2 w-32 h-32 bg-gradient-to-br from-yellow-300 to-orange-500 rounded-full flex items-center justify-center shadow-2xl ring-8 ring-white animate-bounce-subtle">
              <Trophy size={64} className="text-white" />
            </div>
            
            <div className="mt-12 space-y-4">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-blue-50 text-blue-600 rounded-full text-xs font-black uppercase tracking-widest">
                <Sparkles size={14} /> 恭喜你升级了！
              </div>
              <h2 className="text-5xl font-black text-slate-900 leading-tight">
                等级 {levelUpData.newLevel}
              </h2>
              <p className="text-xl font-bold text-slate-500 italic">
                “{getLevelTitle(levelUpData.newLevel)}”
              </p>
            </div>

            <div className="my-10 p-6 bg-slate-50 rounded-3xl border border-slate-100 flex justify-between items-center">
              <div className="text-left">
                <div className="text-[10px] font-black text-slate-400 uppercase">最大经验</div>
                <div className="text-2xl font-black text-slate-800">1.2x 奖励</div>
              </div>
              <div className="w-[1px] h-10 bg-slate-200" />
              <div className="text-right">
                <div className="text-[10px] font-black text-slate-400 uppercase">新成就</div>
                <div className="text-2xl font-black text-slate-800">已解锁</div>
              </div>
            </div>

            <button 
              onClick={() => setLevelUpData(prev => ({ ...prev, show: false }))}
              className="w-full py-5 bg-blue-600 text-white rounded-3xl font-black text-xl hover:bg-blue-700 transition shadow-xl shadow-blue-200 active:scale-95"
            >
              继续探险
            </button>
          </div>
        </div>
      )}
      
      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes fadeInShort { from { opacity: 0; } to { opacity: 1; } }
        @keyframes scaleIn { from { transform: scale(0.9); opacity: 0; } to { transform: scale(1); opacity: 1; } }
        @keyframes shake { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-5px); } 75% { transform: translateX(5px); } }
        @keyframes successPulse {
          0% { transform: scale(1); box-shadow: 0 0 0 0 rgba(34, 197, 94, 0.4); }
          50% { transform: scale(1.05); box-shadow: 0 0 0 15px rgba(34, 197, 94, 0); }
          100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(34, 197, 94, 0); }
        }
        @keyframes rewardFloat {
          0% { opacity: 0; transform: translateY(0); }
          20% { opacity: 1; transform: translateY(-20px); }
          80% { opacity: 1; transform: translateY(-40px); }
          100% { opacity: 0; transform: translateY(-60px); }
        }
        @keyframes expGlow {
          0%, 100% { filter: drop-shadow(0 0 2px rgba(59, 130, 246, 0.5)); }
          50% { filter: drop-shadow(0 0 8px rgba(59, 130, 246, 0.8)); }
        }
        .animate-fadeIn { animation: fadeIn 0.4s ease-out forwards; }
        .animate-fadeInShort { animation: fadeInShort 0.2s ease-out forwards; }
        .animate-scaleIn { animation: scaleIn 0.35s cubic-bezier(0.34, 1.56, 0.64, 1) forwards; }
        .animate-shake { animation: shake 0.2s ease-in-out infinite; }
        .animate-successPulse { animation: successPulse 0.5s ease-out forwards; }
        .animate-rewardFloat { animation: rewardFloat 1s ease-out forwards; }
        .animate-expGlow { animation: expGlow 2s ease-in-out infinite; }
      `}</style>
    </div>
  );
};

export default App;
