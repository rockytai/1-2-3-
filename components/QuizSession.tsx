
import React, { useState, useEffect, useCallback } from 'react';
import { ArrowLeft, Trophy, Check, X, Sparkles, BookMarked, RefreshCw, Home, Coins, Zap } from 'lucide-react';
import { UnitId, Question, Mistake } from '../types';
import { LEVEL_CONFIGS, UNIT_INFO } from '../constants';
import { getDigit, numToText, shuffle } from '../utils/mathUtils';

interface QuizSessionProps {
  unit: UnitId;
  level: number;
  onBack: () => void;
  onComplete: () => void;
  addMistake: (item: Omit<Mistake, 'id'>) => void;
  onEarnRewards: (exp: number, coins: number) => void;
}

const QuizSession: React.FC<QuizSessionProps> = ({ unit, level, onBack, onComplete, addMistake, onEarnRewards }) => {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [isLastCorrect, setIsLastCorrect] = useState(false);
  const [wrongQuestions, setWrongQuestions] = useState<Question[]>([]);

  const generateQuestion = useCallback((unit: UnitId, level: number): Question => {
    const max = LEVEL_CONFIGS[level].max;
    let num = Math.floor(Math.random() * (max - (max/10))) + (max/10);
    
    switch (unit) {
      case 'unit1': {
        const type = Math.random() > 0.5 ? 'numToText' : 'textToNum';
        const correct = type === 'numToText' ? numToText(num) : num.toString();
        const wrong1 = type === 'numToText' ? numToText(num + 10) : (num + 10).toString();
        const wrong2 = type === 'numToText' ? numToText(num - 5 > 0 ? num - 5 : num + 12) : (num - 5 > 0 ? num - 5 : num + 12).toString();
        const wrong3 = type === 'numToText' ? numToText(num + 1) : (num + 1).toString();
        
        return {
          question: type === 'numToText' ? `将数字 ${num} 转换成文字` : `将文字 “${numToText(num)}” 转换成数字`,
          answer: correct,
          options: shuffle([correct, wrong1, wrong2, wrong3])
        };
      }
      case 'unit2': {
        const mode = Math.random() > 0.5 ? 'digit' : 'value';
        const places = [1, 10, 100, 1000].filter(p => p < max);
        const targetPlace = places[Math.floor(Math.random() * places.length)];
        const digit = getDigit(num, targetPlace);
        const val = digit * targetPlace;
        const placeName = targetPlace === 1000 ? '千' : targetPlace === 100 ? '百' : targetPlace === 10 ? '十' : '个';
        
        const correct = mode === 'digit' ? `${placeName}位` : val.toString();
        let options: string[] = [];
        
        if (mode === 'digit') {
          options = ['个位', '十位', '百位', '千位'];
        } else {
          options = [val.toString(), targetPlace.toString(), (digit || 1).toString(), (val + targetPlace).toString()];
        }
        
        return {
          question: mode === 'digit' ? `在数目 ${num} 中，数字 ${digit} 的【数位】是什么？` : `在数目 ${num} 中，数字 ${digit} 的【数值】是多少？`,
          answer: correct,
          options: shuffle(options)
        };
      }
      case 'unit3': {
        const roundTo = level === 1 ? 10 : level === 2 ? 100 : 1000;
        const rName = roundTo === 10 ? '十位' : roundTo === 100 ? '百位' : '千位';
        const rounded = Math.round(num / roundTo) * roundTo;
        
        return {
          question: `找出 ${num} 的【${rName}近似值】`,
          answer: rounded.toString(),
          options: shuffle([
            rounded.toString(), 
            (rounded + roundTo).toString(), 
            (rounded - roundTo).toString(),
            (rounded + (roundTo * 2)).toString()
          ])
        };
      }
      case 'unit4': {
        const isAsc = Math.random() > 0.5;
        const base = Array.from({ length: 4 }, () => Math.floor(Math.random() * max)).sort((a,b)=>a-b);
        const seq = isAsc ? base : [...base].reverse();
        const mIdx = Math.floor(Math.random() * 4);
        const ans = seq[mIdx];
        const display = [...seq]; (display as any)[mIdx] = '？';
        
        return {
          question: `在这组【${isAsc ? '顺序' : '逆序'}排列】中，？处应填：\n${display.join(', ')}`,
          answer: ans.toString(),
          options: shuffle([
            ans.toString(), 
            (ans + 15).toString(), 
            (ans - 15 > 0 ? ans - 15 : ans + 25).toString(),
            (ans + 5).toString()
          ])
        };
      }
      case 'unit5': {
        const step = [2, 5, 10, 100].filter(s => s < max/2)[Math.floor(Math.random() * 3)] || 5;
        const isUp = Math.random() > 0.4;
        const start = Math.floor(Math.random() * (max/2)) + (max/4);
        const seq = Array.from({ length: 4 }, (_, i) => isUp ? start + (i * step) : start - (i * step));
        return {
          question: `观察数列规律：${seq.slice(0, 3).join(', ')}，问号里应该是？`,
          answer: seq[3].toString(),
          options: shuffle([
            seq[3].toString(), 
            (seq[3] + step).toString(), 
            (seq[3] - step > 0 ? seq[3]-step : seq[3]+step*2).toString(),
            (seq[3] + 1).toString()
          ])
        };
      }
      default: return { question: '', answer: '', options: [] };
    }
  }, []);

  useEffect(() => {
    setQuestions(Array.from({ length: 10 }, () => generateQuestion(unit, level)));
  }, [unit, level, generateQuestion]);

  const handleAnswer = (selected: string) => {
    const correct = selected === questions[currentIndex].answer;
    setIsLastCorrect(correct);
    setShowFeedback(true);
    if (correct) {
      setScore(s => s + 1);
      onEarnRewards(20, 10); // Reward 20 EXP and 10 Coins
    } else {
      const w = questions[currentIndex];
      setWrongQuestions(p => [...p, w]);
      addMistake({ unit, level, data: w, timestamp: Date.now() });
    }
  };

  const handleContinue = () => {
    setShowFeedback(false);
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(c => c + 1);
    } else {
      setShowResult(true);
    }
  };

  if (showResult) {
    return (
      <div className="max-w-2xl mx-auto p-6 animate-scaleIn text-center pt-20">
        <div className="bg-white p-12 md:p-16 rounded-[4rem] shadow-2xl border-t-[12px] border-blue-500 relative">
          <div className="absolute -top-16 left-1/2 -translate-x-1/2 w-32 h-32 bg-yellow-400 rounded-full flex items-center justify-center border-8 border-white shadow-xl">
             <Trophy size={64} className="text-white" />
          </div>
          
          <h2 className="text-5xl font-black text-slate-900 mt-8 mb-4">挑战圆满结束！</h2>
          <p className="text-slate-400 text-lg mb-10">这是你的丰厚战利品：</p>
          
          <div className="flex justify-center gap-6 mb-12">
            <div className="bg-blue-50 p-6 rounded-[2.5rem] border border-blue-100 flex flex-col items-center">
              <Zap className="text-blue-500 mb-2" size={32} />
              <div className="text-3xl font-black text-blue-700">+{score * 20}</div>
              <div className="text-[10px] font-bold text-blue-400 uppercase">EXP</div>
            </div>
            <div className="bg-yellow-50 p-6 rounded-[2.5rem] border border-yellow-100 flex flex-col items-center">
              <Coins className="text-yellow-500 mb-2" size={32} />
              <div className="text-3xl font-black text-yellow-700">+{score * 10}</div>
              <div className="text-[10px] font-bold text-yellow-400 uppercase">COINS</div>
            </div>
          </div>

          <div className="flex flex-col items-center mb-12">
            <div className={`text-6xl font-black ${score >= 8 ? 'text-green-500' : 'text-blue-500'}`}>
              答对 {score} 题
            </div>
            <p className="text-slate-400 font-bold">总计 10 题</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button 
              onClick={() => { 
                setQuestions(Array.from({ length: 10 }, () => generateQuestion(unit, level))); 
                setCurrentIndex(0); 
                setScore(0); 
                setShowResult(false); 
                setWrongQuestions([]); 
              }} 
              className="w-full bg-blue-600 text-white py-5 rounded-3xl font-black text-lg hover:bg-blue-700 transition shadow-xl shadow-blue-200 active:scale-95 flex items-center justify-center gap-2"
            >
              <RefreshCw size={24} /> 再玩一次
            </button>
            <button 
              onClick={onComplete} 
              className="w-full bg-slate-100 text-slate-600 py-5 rounded-3xl font-black text-lg hover:bg-slate-200 transition active:scale-95 flex items-center justify-center gap-2"
            >
              <Home size={24} /> 回到主页
            </button>
          </div>
        </div>
      </div>
    );
  }

  const q = questions[currentIndex];
  if (!q) return null;

  return (
    <div className="max-w-4xl mx-auto p-6 md:p-10 animate-fadeIn">
      {/* Feedback Overlay */}
      {showFeedback && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md flex items-center justify-center z-[100] p-6 animate-fadeInShort">
          <div className="bg-white w-full max-w-lg rounded-[3.5rem] shadow-2xl overflow-hidden animate-scaleIn">
            <div className={`p-12 text-center ${isLastCorrect ? 'bg-green-50' : 'bg-red-50'}`}>
              <div className={`w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl ${isLastCorrect ? 'bg-green-500 shadow-green-100' : 'bg-red-500 shadow-red-100'}`}>
                {isLastCorrect ? <Check size={56} className="text-white" /> : <X size={56} className="text-white" />}
              </div>
              <h3 className={`text-4xl font-black ${isLastCorrect ? 'text-green-700' : 'text-red-700'}`}>
                {isLastCorrect ? '回答正确！' : '哎呀，错了'}
              </h3>
              {isLastCorrect && (
                <div className="mt-4 flex justify-center gap-4">
                  <span className="flex items-center gap-1 text-blue-600 font-black text-sm"><Zap size={14}/> +20 EXP</span>
                  <span className="flex items-center gap-1 text-yellow-600 font-black text-sm"><Coins size={14}/> +10 金币</span>
                </div>
              )}
            </div>
            <div className="p-10 text-center">
              {!isLastCorrect && (
                <div className="mb-10 bg-slate-50 p-6 rounded-3xl border border-slate-100">
                  <p className="text-slate-400 text-xs font-black uppercase mb-3 tracking-widest">正确答案应该是：</p>
                  <p className="text-3xl font-black text-slate-900">{q.answer}</p>
                </div>
              )}
              <button 
                onClick={handleContinue}
                className={`w-full py-5 rounded-3xl font-black text-white text-xl transition-all shadow-xl active:scale-95 ${isLastCorrect ? 'bg-green-500 hover:bg-green-600 shadow-green-100' : 'bg-slate-900 hover:bg-black shadow-slate-200'}`}
              >
                {isLastCorrect ? '获得奖励' : '我知道了，继续'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Quiz UI */}
      <div className="flex justify-between items-center mb-10">
        <button 
          onClick={onBack} 
          className="text-slate-400 font-black flex items-center gap-2 hover:text-slate-800 transition-colors bg-white px-4 py-2 rounded-2xl shadow-sm border border-slate-100"
        >
          <ArrowLeft size={18}/> 退出
        </button>
        <div className="flex-1 flex gap-2 mx-8">
          {questions.map((_, i) => (
            <div 
              key={i} 
              className={`h-3 flex-1 rounded-full transition-all duration-500 ${i < currentIndex ? 'bg-green-400 shadow-lg shadow-green-100' : i === currentIndex ? 'bg-blue-500 shadow-lg shadow-blue-100 ring-4 ring-blue-50' : 'bg-slate-200'}`} 
            />
          ))}
        </div>
        <div className="font-black text-slate-400 text-lg bg-white px-4 py-2 rounded-2xl shadow-sm border border-slate-100">
          {currentIndex + 1} <span className="text-slate-200 mx-1">/</span> 10
        </div>
      </div>

      <div className="bg-white p-12 md:p-20 rounded-[4rem] shadow-2xl border border-slate-100 text-center min-h-[600px] flex flex-col items-center justify-center relative overflow-hidden ring-8 ring-white">
        <div className={`absolute top-6 px-5 py-1.5 rounded-full text-xs font-black text-white uppercase tracking-widest shadow-lg ${LEVEL_CONFIGS[level].color}`}>
          {LEVEL_CONFIGS[level].label}
        </div>
        
        <h2 className="text-3xl md:text-5xl font-black text-slate-800 leading-[1.3] mb-20 whitespace-pre-wrap max-w-2xl">
          {q.question}
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 w-full max-w-2xl">
          {q.options.map((opt, i) => (
            <button 
              key={i} 
              onClick={() => handleAnswer(opt)} 
              className="group relative py-6 px-8 bg-slate-50 border-2 border-slate-100 rounded-3xl text-xl font-black text-slate-700 hover:border-blue-500 hover:bg-blue-50 hover:text-blue-700 transition-all active:scale-95 shadow-sm overflow-hidden"
            >
              <div className="absolute top-0 right-0 p-2 opacity-10 font-black text-4xl">{i + 1}</div>
              {opt}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default QuizSession;
