
import React from 'react';
import { ArrowLeft, Lightbulb, ArrowRight, GraduationCap } from 'lucide-react';
import { UnitId, StudyNote } from '../types';
import { UNIT_INFO } from '../constants';

const STUDY_CONTENT: Record<UnitId, StudyNote> = {
  unit1: {
    points: [
      "数位顺序：从右往左依次是个、十、百、千、万。",
      "零的中间法则：数字中间有零要读（如 4005 读作四千零五）。",
      "零的末尾法则：数字末尾的零不读（如 4500 读作四千五百）。",
      "连续零法则：中间连续两个零也只读一个“零”。"
    ],
    examples: [
      { q: "3008", a: "三千零八" },
      { q: "4500", a: "四千五百" },
      { q: "7020", a: "七千零二十" }
    ]
  },
  unit2: {
    points: [
      "数位：指数字所在的位置名称（如“百位”）。",
      "数值：指数字在那个位置上所代表的大小（如 5 在百位代表 500）。",
      "数位分析：写出每个数位上有多少个（如：2个千 + 4个百...）。",
      "数值分析：写出每个数字代表的值相加（如：2000 + 400...）。"
    ],
    examples: [
      { q: "5892 的数位分析", a: "5个千 + 8个百 + 9个十 + 2个一" },
      { q: "5892 的数值分析", a: "5000 + 800 + 90 + 2" },
      { q: "7041 的数值分析", a: "7000 + 40 + 1" }
    ]
  },
  unit3: {
    points: [
      "近似值口诀：四舍五入。看到 0,1,2,3,4 舍去；看到 5,6,7,8,9 进位。",
      "寻找步骤：先看要求哪一位的近似值，再看它右边那一位的数字大小。",
      "进位规则：如果进位后该位变成10，要向更高位再进一。"
    ],
    examples: [
      { q: "452 的十位近似值", a: "450 (看个位是2，舍去)" },
      { q: "452 的百位近似值", a: "500 (看十位是5，进位)" },
      { q: "998 的百位近似值", a: "1000 (进位后变10，再向千进1)" }
    ]
  },
  unit4: {
    points: [
      "顺序排列：从小到大排列数字，像爬楼梯。",
      "逆序排列：从大到小排列数字，像下楼梯。",
      "比较秘诀：先比较最高位（千位），如果相同再比较百位，以此类推。"
    ],
    examples: [
      { q: "1025, 1050, 1100", a: "顺序排列 (从小到大)" },
      { q: "4321, 4210, 4100", a: "逆序排列 (从大到小)" }
    ]
  },
  unit5: {
    points: [
      "找规律：计算相邻两个数之间的差（大的减小的）。",
      "确定方向：判断数字是在变大（加法）还是变小（减法）。",
      "常见规律：2、5、10、100个数。"
    ],
    examples: [
      { q: "10, 15, 20, ?", a: "规律是 +5，答案是 25" },
      { q: "800, 700, 600, ?", a: "规律是 -100，答案是 500" },
      { q: "202, 204, 206, ?", a: "规律是 +2，答案是 208" }
    ]
  }
};

interface StudyNotesProps {
  unit: UnitId;
  onBack: () => void;
  onStartQuiz: () => void;
}

const StudyNotes: React.FC<StudyNotesProps> = ({ unit, onBack, onStartQuiz }) => {
  const content = STUDY_CONTENT[unit];
  const info = UNIT_INFO[unit];

  return (
    <div className="max-w-4xl mx-auto p-6 md:p-10 animate-fadeIn">
      <button 
        onClick={onBack} 
        className="flex items-center gap-3 text-slate-400 mb-10 hover:text-slate-800 font-bold transition-all group"
      >
        <div className="bg-white p-2 rounded-xl shadow-sm border border-slate-100 group-hover:scale-110 transition-transform">
          <ArrowLeft size={20} />
        </div>
        返回主页
      </button>

      <div className="bg-white rounded-[3rem] shadow-2xl overflow-hidden border border-slate-100 ring-8 ring-white">
        <div className={`p-10 md:p-14 flex flex-col md:flex-row items-center gap-8 text-white ${info.btnBg}`}>
          <div className="bg-white/20 p-6 rounded-[2rem] backdrop-blur-md">
            {React.cloneElement(info.icon as React.ReactElement, { size: 48 })}
          </div>
          <div className="text-center md:text-left">
            <h2 className="text-4xl font-black mb-2">{info.title}</h2>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/20 rounded-full text-sm font-bold backdrop-blur-md">
              <GraduationCap size={18} /> 数学大师：核心讲义
            </div>
          </div>
        </div>

        <div className="p-10 md:p-14 space-y-12">
          {/* Core Points */}
          <div>
            <h3 className="text-2xl font-black text-slate-800 flex items-center gap-3 mb-8">
              <div className="w-10 h-10 bg-yellow-100 rounded-2xl flex items-center justify-center">
                <Lightbulb className="text-yellow-500" size={24} />
              </div>
              核心要点
            </h3>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {content.points.map((p, i) => (
                <li key={i} className="group flex gap-4 p-6 bg-slate-50 rounded-3xl border border-slate-100 hover:border-blue-200 transition-all">
                  <div className="mt-1.5 w-6 h-6 bg-white border-2 border-slate-200 rounded-full flex-shrink-0 flex items-center justify-center text-xs font-black text-slate-400 group-hover:border-blue-400 group-hover:text-blue-500">
                    {i + 1}
                  </div>
                  <p className="text-slate-600 font-medium leading-relaxed">{p}</p>
                </li>
              ))}
            </ul>
          </div>

          {/* Examples */}
          <div className="bg-slate-900 p-10 rounded-[2.5rem] relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -mr-10 -mt-10" />
            <h4 className="font-black text-white/40 text-xs uppercase mb-8 tracking-[0.3em] flex items-center gap-2">
              <span className="w-8 h-[2px] bg-white/20" /> 学习范例 (EXAMPLES)
            </h4>
            <div className="space-y-4">
              {content.examples.map((ex, i) => (
                <div key={i} className="flex flex-col md:flex-row justify-between items-center p-6 bg-white/5 border border-white/10 rounded-2xl hover:bg-white/10 transition">
                  <span className="text-white/80 font-bold text-lg mb-2 md:mb-0">{ex.q}</span>
                  <div className="flex items-center gap-4">
                    <ArrowRight size={20} className="text-white/20" />
                    <span className="text-blue-400 text-xl font-black">{ex.a}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button 
            onClick={onStartQuiz} 
            className="w-full py-6 bg-blue-600 text-white rounded-3xl font-black text-xl hover:bg-blue-700 transition flex items-center justify-center gap-3 shadow-2xl shadow-blue-200 active:scale-[0.98]"
          >
            我学会了，去挑战！ <ArrowRight size={24} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default StudyNotes;
