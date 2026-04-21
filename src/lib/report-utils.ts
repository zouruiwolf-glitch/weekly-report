import { Section } from './report-types';

/**
 * 计算所有板块的字数
 */
export function countWords(sections: Section[]): number {
  let count = 0;
  for (const s of sections) {
    count += (s.title?.length || 0) + (s.content?.length || 0);
    if (s.children?.length) count += countWords(s.children);
  }
  return count;
}

/**
 * 计算板块数量（包括子板块）
 */
export function countSections(sections: Section[]): number {
  let count = sections.length;
  for (const s of sections) {
    if (s.children?.length) count += countSections(s.children);
  }
  return count;
}

/**
 * 深度克隆板块数据
 */
export function cloneSections(sections: Section[]): Section[] {
  return JSON.parse(JSON.stringify(sections));
}

/**
 * 在板块列表中查找指定 ID 的板块
 */
export function findSection(sections: Section[], id: number): Section | null {
  for (const s of sections) {
    if (s.id === id) return s;
    if (s.children?.length) {
      const found = findSection(s.children, id);
      if (found) return found;
    }
  }
  return null;
}

/**
 * 查找指定板块的父级板块
 */
export function findParent(
  sections: Section[],
  id: number,
  parent: Section | null = null
): Section | null {
  for (const s of sections) {
    if (s.id === id) return parent;
    if (s.children?.length) {
      const found = findParent(s.children, id, s);
      if (found) return found;
    }
  }
  return null;
}

/**
 * 获取当前日期格式化为 YYYY年M月D日
 */
export function getTodayString(): string {
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth() + 1;
  const day = today.getDate();
  return `${year}年${month}月${day}日`;
}

/**
 * 获取层级前缀
 * 0: 一、二、三...
 * 1: (一)(二)(三)...
 * 2: 1. 2. 3...
 * 3: •
 */
export function getLevelPrefix(depth: number, index: number): string {
  const cn = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
  if (depth === 0) return `${cn[index] || ''}、`;
  if (depth === 1) return `(${cn[index] || ''})`;
  if (depth === 2) return `${index + 1}.`;
  return '•';
}

/**
 * 获取层级标签名称
 */
export function getLevelLabel(level: number): string {
  return ['', '一级', '二级', '三级', '四级'][level] || '';
}

/**
 * 根据进度获取颜色
 */
export function getProgressColor(progress: number): string {
  if (progress < 30) return '#dc2626'; // 红色 - 低进度
  if (progress < 70) return '#d97706'; // 橙色 - 中等进度
  return '#16a34a'; // 绿色 - 高进度
}
