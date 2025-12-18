
import React, { useState, useEffect } from 'react';
import { Sparkles, X, MessageCircle } from 'lucide-react';
import { getMathMotivation } from '../services/geminiService';
import { sounds } from '../utils/audioUtils';

const AITutor: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [motivation, setMotivation] = useState<string>('正在思考为你鼓劲的话...');

  useEffect(() => {
    if (isOpen) {
      getMathMotivation().then(setMotivation);
    }
  }, [isOpen]);

  const toggleOpen = () => {
    sounds.click();
    setIsOpen(!isOpen);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {isOpen ? (
        <div className="bg-white w-72 rounded-3xl shadow-2xl border border-blue-100 overflow-hidden animate-scaleIn">
          <div className="bg-blue-600 p-4 text-white flex justify-between items-center">
            <div className="flex items-center gap-2">
              <Sparkles size={18} />
              <span className="font-bold">AI 数学小助手</span>
            </div>
            <button onClick={toggleOpen}><X size={18} /></button>
          </div>
          <div className="p-5">
            <div className="bg-blue-50 p-4 rounded-2xl text-blue-800 text-sm leading-relaxed border border-blue-100">
              "{motivation}"
            </div>
            <p className="text-[10px] text-slate-400 mt-3 text-center">由 Gemini 3 提供智慧支持</p>
          </div>
        </div>
      ) : (
        <button 
          onClick={toggleOpen}
          className="w-14 h-14 bg-blue-600 text-white rounded-full flex items-center justify-center shadow-lg hover:shadow-xl transition-all hover:scale-110 animate-float"
        >
          <Sparkles size={24} />
        </button>
      )}
    </div>
  );
};

export default AITutor;
