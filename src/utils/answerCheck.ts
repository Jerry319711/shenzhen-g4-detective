import { CaseStep } from '../types';

/**
 * 真实应用题/填空题智能判题器：
 * 自动忽略首尾空格、全角/半角差异、大小写与常见中文单位后缀（如 "16题" / "16" / "16.0" 均可判对）
 */
export function normalizeFreeAnswer(raw: string, unit?: string): string {
  let s = raw
    .trim()
    .toLowerCase()
    .replace(/[\s，,。、]/g, '')
    .replace(/＝/g, '=');
  if (unit) {
    const cleanUnit = unit.trim().toLowerCase();
    if (cleanUnit && s.endsWith(cleanUnit)) {
      s = s.slice(0, -cleanUnit.length).trim();
    }
  }
  // 去掉常见单字单位尾缀（如孩子习惯顺手打上“个/元/秒/米/人/盆/天/分/年/厘米”）
  s = s.replace(/(个小朋友|个桃子|个桃|厘米|分钟|小时|题|道|个|人|年|岁|秒|米|元|分|盆|天|cm)$/i, '');
  // 数值标准化（如 16.0 -> 16, 04.5 -> 4.5）
  if (/^-?\d+(\.\d+)?$/.test(s)) {
    const num = Number(s);
    if (!Number.isNaN(num)) return String(num);
  }
  return s;
}

export function isFreeInputStep(step: CaseStep): boolean {
  return step.answerMode === 'input' && Array.isArray(step.acceptedAnswers) && step.acceptedAnswers.length > 0;
}

export function checkFreeInputAnswer(raw: string, step: CaseStep): boolean {
  if (!raw.trim()) return false;
  const userNorm = normalizeFreeAnswer(raw, step.inputUnit);
  if (!userNorm) return false;
  const targets = (step.acceptedAnswers || []).map((a) => normalizeFreeAnswer(a, step.inputUnit));
  return targets.includes(userNorm);
}
