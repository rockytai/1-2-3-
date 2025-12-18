
import React, { useState, useEffect } from 'react';
import { Screen, UnitId, Mistake, UserProfile } from './types';
import HomeScreen from './components/HomeScreen';
import StudyNotes from './components/StudyNotes';
import LevelSelector from './components/LevelSelector';
import QuizSession from './components/QuizSession';
import MistakeBank from './components/MistakeBank';
import AITutor from './components/AITutor';

const INITIAL_PROFILE: UserProfile = {
  level: 1,
  exp: 0,
  maxExp: 100,
  coins: 0,
  totalSolved: 0
};

const App: React.FC = () => {
  const [activeScreen, setActiveScreen] = useState<Screen>('home');
  const [selectedUnit, setSelectedUnit] = useState<UnitId | null>(null);
  const [selectedLevel, setSelectedLevel] = useState<number | null>(null);
  const [mistakes, setMistakes] = useState<Mistake[]>([]);
  const [userProfile, setUserProfile] = useState<UserProfile>(INITIAL_PROFILE);

  useEffect(() => {
    const savedMistakes = localStorage.getItem('math_master_mistakes_v6');
    if (savedMistakes) setMistakes(JSON.parse(savedMistakes));

    const savedProfile = localStorage.getItem('math_master_profile_v6');
    if (savedProfile) setUserProfile(JSON.parse(savedProfile));
  }, []);

  useEffect(() => {
    localStorage.setItem('math_master_mistakes_v6', JSON.stringify(mistakes));
  }, [mistakes]);

  useEffect(() => {
    localStorage.setItem('math_master_profile_v6', JSON.stringify(userProfile));
  }, [userProfile]);

  const addMistake = (item: Omit<Mistake, 'id'>) => {
    const exists = mistakes.some(m => m.data.question === item.data.question);
    if (!exists) {
      setMistakes(prev => [...prev, { ...item, id: `${Date.now()}-${Math.random()}` }]);
    }
  };

  const removeMistake = (id: string) => {
    setMistakes(prev => prev.filter(m => m.id !== id));
  };

  const updateProfile = (expGain: number, coinGain: number) => {
    setUserProfile(prev => {
      let newExp = prev.exp + expGain;
      let newLevel = prev.level;
      let newMaxExp = prev.maxExp;
      
      while (newExp >= newMaxExp) {
        newExp -= newMaxExp;
        newLevel += 1;
        newMaxExp = Math.floor(newMaxExp * 1.2);
      }

      return {
        ...prev,
        level: newLevel,
        exp: newExp,
        maxExp: newMaxExp,
        coins: prev.coins + coinGain,
        totalSolved: prev.totalSolved + 1
      };
    });
  };

  const navigateTo = (screen: Screen, unit?: UnitId, level?: number) => {
    if (unit) setSelectedUnit(unit);
    if (level) setSelectedLevel(level);
    setActiveScreen(screen);
    window.scrollTo({ top: 0, behavior: 'smooth' });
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
      
      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes fadeInShort { from { opacity: 0; } to { opacity: 1; } }
        @keyframes scaleIn { from { transform: scale(0.9); opacity: 0; } to { transform: scale(1); opacity: 1; } }
        @keyframes shake { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-5px); } 75% { transform: translateX(5px); } }
        .animate-fadeIn { animation: fadeIn 0.4s ease-out forwards; }
        .animate-fadeInShort { animation: fadeInShort 0.2s ease-out forwards; }
        .animate-scaleIn { animation: scaleIn 0.35s cubic-bezier(0.34, 1.56, 0.64, 1) forwards; }
        .animate-shake { animation: shake 0.2s ease-in-out infinite; }
      `}</style>
    </div>
  );
};

export default App;
