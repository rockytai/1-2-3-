
import React, { useState, useRef, useEffect } from 'react';
import { ArrowLeft, BookMarked, RefreshCw, Trash2, Check, X, Trophy, Sparkles, Loader2, Send } from 'lucide-react';
import { Mistake } from '../types';
import { LEVEL_CONFIGS, UNIT_INFO } from '../constants';
import { getConceptExplanation } from '../services/geminiService';
import { sounds } from '../utils/audioUtils';

interface MistakeBankProps {
  mistakes: Mistake[];
  onBack: () => void;
  onCorrect: (id: string) => void;
}

const MistakeBank: React.FC<MistakeBankProps> = ({ mistakes, onBack, onCorrect }) => {
  const [challenging, setChallenging] = useState<Mistake | null>(null);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [aiExplanation, setAiExplanation] = useState<string | null>(null);
  const [isLoadingAi, setIsLoadingAi] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (challenging?.data.type === 'input' && inputRef.current) {
      inputRef.current.focus();
    }
  }, [challenging]);

  const checkAnswer = (selected: string) => {
    if (!challenging) return;
    if (selected.trim() === challenging.data.answer) {
      sounds.correct();
      setFeedback('correct');
      setTimeout(() => { 
        onCorrect(challenging.id); 
        setChallenging(null); 
        setFeedback(null);
        setAiExplanation(null);
        setInputValue('');
      }, 1500);
    } else {
      sounds.wrong();
      setFeedback('wrong');
      setTimeout(() => setFeedback(null), 1000);
    }
  };

  const handleAiHelp = async () => {
    sounds.click();
    if (!challenging) return;
    setIsLoadingAi(true);
    const explanation = await getConceptExplanation(
      challenging.data.question,
      "这个题目我做错了",
      challenging.data.answer
    );
    setAiExplanation(explanation);
    setIsLoadingAi(false);
  };

  return (
    <div className="max-w-5xl mx-auto p-6 md:p-10 animate-fadeIn">
      <div className="flex items-center justify-between mb-12">
        <button onClick={() => { sounds.click(); onBack(); }} className="flex items-center gap-3 text-slate-400 hover:text-slate-800 font-bold transition-all group">
          <div className="bg-white p-2 rounded-xl shadow-sm border border-slate-100 group-hover:scale-110 transition-transform">
            <ArrowLeft size={20} />
          </div>
          主页
        </button>
        <h2 className="text-3xl font-black flex items-center gap-4 text-orange-600">
          <div className="w-12 h-12 bg-orange-100 rounded-2xl flex items-center justify-center">
            <BookMarked size={32} />
          </div>
          错题记录 <span className="text-slate-300 font-medium ml-2">{mistakes.length}</span>
        </h2>
      </div>

      {challenging ? (
        <div className="animate-scaleIn max-w-2xl mx-auto bg-white p-12 md:p-20 rounded-[4rem] shadow-2xl border-t-[12px] border-orange-500 text-center relative ring-8 ring-white">
          <div className="absolute top-6 left-1/2 -translate-x-1/2 flex items-center gap-2 px-4 py-1.5 bg-orange-50 text-orange-700 rounded-full text-xs font-black uppercase tracking-widest border border-orange-100">
            正在重新挑战 · {challenging.data.type === 'input' ? '填空' : '选择'}
          </div>

          <h3 className="text-3xl md:text-4xl font-black text-slate-800 mb-12 leading-tight whitespace-pre-wrap">
            {challenging.data.question}
          </h3>

          {challenging.data.type === 'choice' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-12">
              {challenging.data.options.map((opt, idx) => (
                <button 
                  key={idx} 
                  onClick={() => checkAnswer(opt)} 
                  className={`p-6 rounded-3xl border-2 font-black text-lg transition-all active:scale-[0.98] ${
                    feedback === 'correct' && opt === challenging.data.answer 
                    ? 'bg-green-500 border-green-500 text-white shadow-xl shadow-green-200 scale-105' 
                    : feedback === 'wrong' 
                    ? 'bg-slate-50 text-slate-300 border-slate-100 animate-shake' 
                    : 'bg-orange-50 border-orange-100 text-orange-700 hover:border-orange-400 hover:bg-orange-100/50'
                  }`} 
                  disabled={feedback !== null}
                >
                  {opt}
                </button>
              ))}
            </div>
          ) : (
            <div className="mb-12">
              <input 
                ref={inputRef}
                type="text" 
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && checkAnswer(inputValue)}
                disabled={feedback !== null}
                placeholder="输入答案..."
                className={`w-full text-2xl font-black text-center p-6 rounded-3xl border-4 outline-none transition-all ${
                  feedback === 'correct' 
                    ? "border-green-500 bg-green-50 text-green-700 shadow-lg" 
                    : feedback === 'wrong'
                    ? "border-red-500 bg-red-50 text-red-700 animate-shake"
                    : "border-orange-100 bg-orange-50 focus:border-orange-400 focus:bg-white text-slate-800"
                }`}
              />
              {feedback === null && (
                <button 
                  onClick={() => checkAnswer(inputValue)}
                  disabled={!inputValue.trim()}
                  className="mt-4 w-full py-4 bg-orange-600 text-white rounded-2xl font-black flex items-center justify-center gap-2 hover:bg-orange-700 disabled:opacity-50 transition"
                >
                  验证答案 <Send size={18} />
                </button>
              )}
            </div>
          )}

          {aiExplanation && (
            <div className="bg-blue-50 p-6 rounded-3xl border border-blue-100 mb-8 text-left animate-fadeInShort">
              <div className="flex items-center gap-2 text-blue-700 font-black mb-2"><Sparkles size={18} /> AI 导师解惑：</div>
              <p className="text-blue-800 leading-relaxed text-sm italic">"{aiExplanation}"</p>
            </div>
          )}

          <div className="flex flex-col gap-3">
             {feedback === 'correct' && <div className="flex items-center justify-center gap-2 text-green-600 font-black text-xl animate-bounce mb-4"><Check size={28}/> 恭喜答对！</div>}
             <div className="flex gap-3">
               <button onClick={handleAiHelp} disabled={isLoadingAi || !!aiExplanation} className="flex-1 flex items-center justify-center gap-2 bg-blue-100 text-blue-700 py-4 rounded-2xl font-black hover:bg-blue-200 transition disabled:opacity-50">
                 {isLoadingAi ? <Loader2 className="animate-spin" size={20} /> : <Sparkles size={20} />}
                 {aiExplanation ? '已解释' : 'AI 讲讲思路'}
               </button>
               <button onClick={() => { sounds.click(); setChallenging(null); setAiExplanation(null); setInputValue(''); }} className="px-8 py-4 bg-slate-100 text-slate-400 rounded-2xl font-bold hover:bg-slate-200 transition">返回</button>
             </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {mistakes.length === 0 ? (
            <div className="text-center py-24 bg-white rounded-[4rem] border-4 border-dashed border-slate-100">
              <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6 text-slate-200"><Trophy size={64} /></div>
              <p className="text-slate-400 font-black text-3xl mb-2">没有任何错题！</p>
              <p className="text-slate-300 font-bold">你真是太厉害了，保持下去！</p>
            </div>
          ) : (
            mistakes.map((m) => (
              <div key={m.id} className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 flex flex-col lg:flex-row justify-between items-center gap-8 group transition-all hover:shadow-2xl hover:border-orange-200">
                <div className="flex-1 text-center lg:text-left">
                  <div className="flex flex-wrap items-center gap-3 mb-4 justify-center lg:justify-start">
                    <span className={`text-[11px] font-black px-4 py-1.5 rounded-full text-white tracking-widest uppercase shadow-md ${LEVEL_CONFIGS[m.level].color}`}>等级 {m.level}</span>
                    <span className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 rounded-full text-xs font-black text-slate-400 border border-slate-100">{UNIT_INFO[m.unit].icon} {UNIT_INFO[m.unit].title}</span>
                    <span className="text-[10px] font-black px-3 py-1 bg-slate-100 rounded-full text-slate-400">{m.data.type === 'input' ? '填空题' : '选择题'}</span>
                  </div>
                  <div className="text-slate-800 font-black text-xl lg:text-2xl leading-relaxed max-w-2xl">{m.data.question.split('\n')[0]}</div>
                </div>
                <div className="flex gap-3 w-full lg:w-auto">
                   <button onClick={() => { sounds.click(); setChallenging(m); }} className="flex-1 lg:flex-none flex items-center justify-center gap-2 bg-orange-600 text-white px-8 py-4 rounded-3xl font-black shadow-xl shadow-orange-100 hover:bg-orange-700 transition active:scale-95">
                     <RefreshCw size={20}/> 重新挑战
                   </button>
                   <button onClick={() => { sounds.click(); onCorrect(m.id); }} className="p-4 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-2xl transition-all active:scale-90"><Trash2 size={24}/></button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default MistakeBank;
