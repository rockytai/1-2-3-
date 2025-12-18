
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { ArrowLeft, Trophy, Check, X, Sparkles, BookMarked, RefreshCw, Home, Coins, Zap, Send, Flame } from 'lucide-react';
import { UnitId, Question, Mistake } from '../types';
import { LEVEL_CONFIGS, UNIT_INFO } from '../constants';
import { getDigit, numToText, shuffle } from '../utils/mathUtils';
import { sounds } from '../utils/audioUtils';

interface QuizSessionProps {
  unit: UnitId;
  level: number;
  onBack: () => void;
  onComplete: () => void;
  addMistake: (item: Omit<Mistake, 'id'>) => void;
  onEarnRewards: (exp: number, coins: number, combo: number) => void;
}

const QuizSession: React.FC<QuizSessionProps> = ({ unit, level, onBack, onComplete, addMistake, onEarnRewards }) => {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [totalExp, setTotalExp] = useState(0);
  const [totalCoins, setTotalCoins] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [isLastCorrect, setIsLastCorrect] = useState(false);
  const [wrongQuestions, setWrongQuestions] = useState<Question[]>([]);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [inputValue, setInputValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const generateQuestion = useCallback((unit: UnitId, level: number): Question => {
    const max = LEVEL_CONFIGS[level].max;
    let num = Math.floor(Math.random() * (max - (max/10))) + (max/10);
    const isInputType = Math.random() > 0.6;
    
    switch (unit) {
      case 'unit1': {
        const type = Math.random() > 0.5 ? 'numToText' : 'textToNum';
        const correct = type === 'numToText' ? numToText(num) : num.toString();
        const wrong1 = type === 'numToText' ? numToText(num + 10) : (num + 10).toString();
        const wrong2 = type === 'numToText' ? numToText(num - 5 > 0 ? num - 5 : num + 12) : (num - 5 > 0 ? num - 5 : num + 12).toString();
        const wrong3 = type === 'numToText' ? numToText(num + 1) : (num + 1).toString();
        
        return {
          type: isInputType ? 'input' : 'choice',
          question: type === 'numToText' ? `将数字 ${num} 转换成文字` : `将文字 “${numToText(num)}” 转换成数字`,
          answer: correct,
          options: isInputType ? [] : shuffle([correct, wrong1, wrong2, wrong3])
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
          type: isInputType && mode === 'value' ? 'input' : 'choice',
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
          type: isInputType ? 'input' : 'choice',
          question: `找出 ${num} 的【${rName}近似值】`,
          answer: rounded.toString(),
          options: isInputType ? [] : shuffle([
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
          type: 'choice',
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
          type: isInputType ? 'input' : 'choice',
          question: `观察数列规律：${seq.slice(0, 3).join(', ')}，问号里应该是？`,
          answer: seq[3].toString(),
          options: isInputType ? [] : shuffle([
            seq[3].toString(), 
            (seq[3] + step).toString(), 
            (seq[3] - step > 0 ? seq[3]-step : seq[3]+step*2).toString(),
            (seq[3] + 1).toString()
          ])
        };
      }
      default: return { type: 'choice', question: '', answer: '', options: [] };
    }
  }, []);

  useEffect(() => {
    setQuestions(Array.from({ length: 10 }, () => generateQuestion(unit, level)));
  }, [unit, level, generateQuestion]);

  useEffect(() => {
    if (questions[currentIndex]?.type === 'input' && inputRef.current) {
      inputRef.current.focus();
    }
  }, [currentIndex, questions]);

  const handleAnswer = (selected: string) => {
    if (selectedOption || (questions[currentIndex].type === 'input' && showFeedback)) return;
    setSelectedOption(selected);
    const correct = selected.trim() === questions[currentIndex].answer;
    setIsLastCorrect(correct);
    if (correct) {
      sounds.correct();
      const currentCombo = combo + 1;
      const expReward = 20 + (currentCombo > 1 ? currentCombo * 5 : 0);
      const coinReward = 10 + (currentCombo > 2 ? Math.floor(currentCombo / 2) * 5 : 0);
      setScore(s => s + 1);
      setCombo(currentCombo);
      setTotalExp(prev => prev + expReward);
      setTotalCoins(prev => prev + coinReward);
      onEarnRewards(expReward, coinReward, currentCombo);
    } else {
      sounds.wrong();
      setCombo(0);
      const w = questions[currentIndex];
      setWrongQuestions(p => [...p, w]);
      addMistake({ unit, level, data: w, timestamp: Date.now() });
    }
    setTimeout(() => {
      setShowFeedback(true);
    }, 800);
  };

  const handleContinue = () => {
    sounds.click();
    setShowFeedback(false);
    setSelectedOption(null);
    setInputValue('');
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(c => c + 1);
    } else {
      sounds.complete();
      setShowResult(true);
    }
  };

  const handleInputSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim()) handleAnswer(inputValue);
  };

  if (showResult) {
    return (
      <div className="max-w-2xl mx-auto p-6 animate-scaleIn text-center pt-20">
        <div className="bg-white p-12 md:p-16 rounded-[4rem] shadow-2xl border-t-[12px] border-blue-500 relative">
          <div className="absolute -top-16 left-1/2 -translate-x-1/2 w-32 h-32 bg-yellow-400 rounded-full flex items-center justify-center border-8 border-white shadow-xl">
             <Trophy size={64} className="text-white" />
          </div>
          <h2 className="text-5xl font-black text-slate-900 mt-8 mb-4">挑战圆满结束！</h2>
          <div className="flex justify-center gap-6 mb-12 mt-8">
            <div className="bg-blue-50 p-6 rounded-[2.5rem] border border-blue-100 flex flex-col items-center min-w-[120px]">
              <Zap className="text-blue-500 mb-2" size={32} />
              <div className="text-3xl font-black text-blue-700">+{totalExp}</div>
              <div className="text-[10px] font-bold text-blue-400 uppercase tracking-widest">TOTAL EXP</div>
            </div>
            <div className="bg-yellow-50 p-6 rounded-[2.5rem] border border-yellow-100 flex flex-col items-center min-w-[120px]">
              <Coins className="text-yellow-500 mb-2" size={32} />
              <div className="text-3xl font-black text-yellow-700">+{totalCoins}</div>
              <div className="text-[10px] font-bold text-yellow-400 uppercase tracking-widest">TOTAL COINS</div>
            </div>
          </div>
          <div className="flex flex-col items-center mb-12">
            <div className={`text-6xl font-black ${score >= 8 ? 'text-green-500' : 'text-blue-500'}`}>
              答对 {score} 题
            </div>
            <p className="text-slate-400 font-bold">连击奖励已计入总额</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button onClick={() => { sounds.click(); setQuestions(Array.from({ length: 10 }, () => generateQuestion(unit, level))); setCurrentIndex(0); setScore(0); setCombo(0); setTotalExp(0); setTotalCoins(0); setShowResult(false); setWrongQuestions([]); setSelectedOption(null); }} className="w-full bg-blue-600 text-white py-5 rounded-3xl font-black text-lg hover:bg-blue-700 transition shadow-xl shadow-blue-200 active:scale-95 flex items-center justify-center gap-2">
              <RefreshCw size={24} /> 再玩一次
            </button>
            <button onClick={() => { sounds.click(); onComplete(); }} className="w-full bg-slate-100 text-slate-600 py-5 rounded-3xl font-black text-lg hover:bg-slate-200 transition active:scale-95 flex items-center justify-center gap-2">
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
              {isLastCorrect && combo > 1 && (
                <div className="mt-4 flex items-center justify-center gap-2 text-orange-500 font-black animate-bounce">
                  <Flame size={20} /> COMBO x{combo} BONUS!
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
              <button onClick={handleContinue} className={`w-full py-5 rounded-3xl font-black text-white text-xl transition-all shadow-xl active:scale-95 ${isLastCorrect ? 'bg-green-500 hover:bg-green-600 shadow-green-100' : 'bg-slate-900 hover:bg-black shadow-slate-200'}`}>
                {isLastCorrect ? '获得奖励' : '继续挑战'}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex justify-between items-center mb-10">
        <button onClick={() => { sounds.click(); onBack(); }} className="text-slate-400 font-black flex items-center gap-2 hover:text-slate-800 transition-colors bg-white px-4 py-2 rounded-2xl shadow-sm border border-slate-100">
          <ArrowLeft size={18}/> 退出
        </button>
        <div className="flex-1 flex gap-2 mx-8">
          {questions.map((_, i) => (
            <div key={i} className={`h-3 flex-1 rounded-full transition-all duration-500 ${i < currentIndex ? 'bg-green-400 shadow-lg shadow-green-100' : i === currentIndex ? 'bg-blue-500 shadow-lg shadow-blue-100 ring-4 ring-blue-50' : 'bg-slate-200'}`} />
          ))}
        </div>
        <div className="font-black text-slate-400 text-lg bg-white px-4 py-2 rounded-2xl shadow-sm border border-slate-100">
          {currentIndex + 1} <span className="text-slate-200 mx-1">/</span> 10
        </div>
      </div>

      <div className="bg-white p-12 md:p-20 rounded-[4rem] shadow-2xl border border-slate-100 text-center min-h-[600px] flex flex-col items-center justify-center relative overflow-hidden ring-8 ring-white">
        <div className={`absolute top-6 px-5 py-1.5 rounded-full text-xs font-black text-white uppercase tracking-widest shadow-lg ${LEVEL_CONFIGS[level].color}`}>
          {LEVEL_CONFIGS[level].label} {q.type === 'input' ? '· 填空' : '· 选择'}
        </div>

        {combo > 0 && (
          <div className="absolute top-10 right-10 flex flex-col items-center animate-bounce-subtle">
            <div className="bg-orange-500 text-white w-14 h-14 rounded-full flex items-center justify-center shadow-lg border-4 border-white">
              <Flame size={28} />
            </div>
            <div className="mt-1 font-black text-orange-600 text-xl italic tracking-tighter">x{combo}</div>
          </div>
        )}
        
        <h2 className="text-3xl md:text-5xl font-black text-slate-800 leading-[1.3] mb-16 whitespace-pre-wrap max-w-2xl">
          {q.question}
        </h2>

        {q.type === 'choice' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 w-full max-w-2xl">
            {q.options.map((opt, i) => {
              const isSelected = opt === selectedOption;
              const isCorrect = opt === q.answer;
              let buttonClass = "bg-slate-50 border-slate-100 text-slate-700 hover:border-blue-500 hover:bg-blue-50 hover:text-blue-700";
              if (selectedOption) {
                if (isSelected) {
                  buttonClass = isLastCorrect 
                    ? "bg-green-500 border-green-500 text-white shadow-xl shadow-green-200 animate-successPulse"
                    : "bg-red-500 border-red-500 text-white shadow-xl shadow-red-200 animate-shake";
                } else if (isCorrect) {
                  buttonClass = "bg-green-100 border-green-200 text-green-700";
                } else {
                  buttonClass = "bg-slate-50 border-slate-100 text-slate-300 opacity-50";
                }
              }
              return (
                <button key={i} onClick={() => handleAnswer(opt)} disabled={!!selectedOption} className={`group relative py-6 px-8 border-2 rounded-3xl text-xl font-black transition-all active:scale-95 shadow-sm overflow-hidden ${buttonClass}`}>
                  {isSelected && isLastCorrect && (
                    <>
                      <div className="absolute top-0 left-1/4 animate-rewardFloat text-blue-500 flex items-center gap-1 font-black pointer-events-none">
                        <Zap size={14} /> +{20 + (combo > 0 ? combo * 5 : 0)}
                      </div>
                      <div className="absolute top-0 right-1/4 animate-rewardFloat text-yellow-600 flex items-center gap-1 font-black pointer-events-none" style={{ animationDelay: '0.1s' }}>
                        <Coins size={14} /> +{10 + (combo > 1 ? Math.floor(combo/2)*5 : 0)}
                      </div>
                    </>
                  )}
                  <div className="absolute top-0 right-0 p-2 opacity-10 font-black text-4xl">{i + 1}</div>
                  {opt}
                </button>
              );
            })}
          </div>
        ) : (
          <form onSubmit={handleInputSubmit} className="w-full max-w-md">
            <div className="relative group">
              <input 
                ref={inputRef}
                type="text" 
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                disabled={!!selectedOption || showFeedback}
                placeholder="在此输入你的答案..."
                className={`w-full text-3xl font-black text-center p-8 rounded-[2.5rem] border-4 outline-none transition-all shadow-inner ${
                  selectedOption 
                    ? isLastCorrect 
                      ? "border-green-500 bg-green-50 text-green-700 animate-successPulse" 
                      : "border-red-500 bg-red-50 text-red-700 animate-shake"
                    : "border-slate-100 bg-slate-50 focus:border-blue-400 focus:bg-white text-slate-800"
                }`}
              />
              {selectedOption && isLastCorrect && (
                <div className="absolute -top-12 left-1/2 -translate-x-1/2 flex gap-4">
                  <div className="animate-rewardFloat text-blue-500 flex items-center gap-1 font-black"><Zap size={18} /> +{20 + (combo > 0 ? combo * 5 : 0)}</div>
                  <div className="animate-rewardFloat text-yellow-600 flex items-center gap-1 font-black" style={{ animationDelay: '0.1s' }}><Coins size={18} /> +{10 + (combo > 1 ? Math.floor(combo/2)*5 : 0)}</div>
                </div>
              )}
            </div>
            {!selectedOption && (
              <button type="submit" disabled={!inputValue.trim()} className="mt-8 w-full py-5 bg-blue-600 text-white rounded-[2rem] font-black text-xl hover:bg-blue-700 transition shadow-xl shadow-blue-100 flex items-center justify-center gap-3 disabled:opacity-50 disabled:bg-slate-300">
                提交答案 <Send size={20} />
              </button>
            )}
          </form>
        )}
      </div>
    </div>
  );
};

export default QuizSession;
