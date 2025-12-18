
export const getDigit = (num: number, place: number): number => Math.floor((num / place) % 10);

export const numToText = (num: number): string => {
  const digits = ["零", "一", "二", "三", "四", "五", "六", "七", "八", "九"];
  const units = ["", "十", "百", "千", "万"];
  if (num === 0) return "零";
  let str = num.toString();
  let result = "";
  let zeroFlag = false;
  for (let i = 0; i < str.length; i++) {
    let n = parseInt(str[i]);
    let unitIdx = str.length - 1 - i;
    if (n !== 0) {
      if (zeroFlag) { result += "零"; zeroFlag = false; }
      result += digits[n] + units[unitIdx];
    } else {
      if (unitIdx > 0) zeroFlag = true;
    }
  }
  if (result.startsWith("一十")) result = result.substring(1);
  return result;
};

export const shuffle = <T,>(arr: T[]): T[] => {
  return [...new Set(arr)].sort(() => Math.random() - 0.5);
};
