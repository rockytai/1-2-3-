
import { GoogleGenAI } from "@google/genai";

// Fix: Initialize GoogleGenAI inside functions to ensure it uses the most up-to-date API key.
// Follow strict requirement: Use process.env.API_KEY directly without fallbacks or ternary defaults.

export const getConceptExplanation = async (question: string, wrongAnswer: string, correctAnswer: string) => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `
        你是一个亲切的小学数学老师。一个学生在一道数学题上出错了。
        题目: ${question}
        学生选了: ${wrongAnswer}
        正确答案应该是: ${correctAnswer}
        
        请用非常通俗易懂、温和、鼓励的语言解释这个数学概念（字数控制在100字以内），并告诉他下次该怎么思考。
      `,
      config: {
        temperature: 0.7,
        topP: 0.9,
      }
    });

    return response.text || "加油！数学很有趣，多思考一下就能掌握啦！";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "加油！让我们再仔细看看这道题的逻辑。";
  }
};

export const getMathMotivation = async () => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: "给正在学习数学的小朋友写一句短小精悍的鼓励性话语，用中文，带一点活泼可爱的语气。",
    });
    return response.text || "你是最棒的小小数学家！";
  } catch (error) {
    return "保持好奇心，你一定能行！";
  }
};