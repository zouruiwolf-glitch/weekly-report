/* eslint-disable no-useless-escape */
import { Upload, FileText, X, Loader2 } from 'lucide-react';
import { useState, useRef } from 'react';
import mammoth from 'mammoth';
import { Section } from '@/lib/report-types';

interface DocumentImportProps {
  onImportComplete: (sections: Section[], title?: string, dateRange?: string, department?: string) => void;
}

// 序号类型定义
interface NumberingInfo {
  type: string;
  level: number;
  prefix: string;
  numeral: string;
  rawText: string;
}

// 文本块定义
interface TextBlock {
  text: string;
  rawText: string;
  tagName: string;
  hasNumbering: boolean;
  numbering: NumberingInfo | null;
  confidence: number;
  hasProgress?: boolean;
  progress?: number;
  isVirtual?: boolean;
  note?: string;
}

// 处理后的标题项
interface ProcessedItem {
  text: string;
  level: number;
  numbering: NumberingInfo | null;
  confidence: number;
  hasProgress?: boolean;
  progress?: number;
  isVirtual?: boolean;
  note?: string;
}

// 预编译的正则表达式（性能优化 + 增强兼容性）
const REGEX_PATTERNS = {
  // 一级：中文数字 + 各种分隔符（顿号、逗号、点、空格等）
  // 支持变体：一、 一, 一. 一 一  一.
  level1: /^([一二三四五六七八九十百]+)[、,，.．·:：\s]+/,

  // 二级：各种括号 + 中文数字 + 各种括号
  // 支持变体：(一) （一） (一) 〔一〕 【一】 ｛一｝
  level2: /^[(（\[〔【{｝｛]\s*([一二三四五六七八九十百]+)\s*[)）\]〕】}｝｛]/,

  // 三级：阿拉伯数字 + 各种分隔符（后面必须是中文或字母，不能是数字）
  // 避免匹配 "2.46亿元" 这样的数据
  // 支持变体：1. 1． 1、 1, 1， 1:
  level3: /^(\d+)[\.．、,，:：·\s]+([^\d\r\n].*|$)/,

  // 四级：各种括号 + 阿拉伯数字 + 各种括号
  // 支持变体：(1) （1） [1] 〔1〕 【1】
  level4: /^[(（\[〔【{]\s*(\d+)\s*[)）\]〕】}]/,

  // 圆圈数字
  circle: /^([①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳])/,

  // 字母序号
  letter: /^([a-zA-Z])[\.\s、,，:：]+/,
  letterParen: /^[(（\[〔【]\s*([a-zA-Z])\s*[)）\]〕】]/,

  // 章节号
  chapter: /^第([一二三四五六七八九十百\d]+)[章节条款]/,

  // 以标点结尾（用于判断标题是否完整）
  endsWithPunctuation: /[。；：！？]$/,

  // 以"如下"等词结尾（强制断行）
  endsWithBreakWord: /(通知如下|规定如下|现提出以下|要求如下|公告如下|通报如下|批复如下|意见如下|函复如下|安排如下|计划如下)$/,

  // 正文开头词（如果下一行以这些词开头，不合并）
  contentStartWords: /^(根据|按照|结合|针对|为|为了|关于|现将|经|通过|随着|一是|二是|三是|四是|五是)/,

  // 用于分割多个标题的全局匹配模式
  splitLevel1: /(?=[一二三四五六七八九十百]+[、,，.．·:：\s]+)/g,
  splitLevel2: /(?=[(（\[〔【{｝｛]\s*[一二三四五六七八九十百]+\s*[)）\]〕】}｝｛])/g,
  splitLevel3: /(?=\d+[\.．、,，:：·\s]+)/g,
  splitLevel4: /(?=[(（\[〔【{]\s*\d+\s*[)）\]〕】}])/g,

  // 序号优先级权重（用于判断更可能的层级）
  numberingPriority: {
    level1: 100,
    level2: 90,
    level3: 80,
    level4: 70,
    circle: 60,
    letter: 50,
    chapter: 100
  }
};

// 序号标准化：将各种变体映射到标准格式（增强版：支持更多变体）
const normalizeNumbering = (text: string): { normalized: string; originalPrefix: string } => {
  let normalized = text.trim();
  let originalPrefix = '';

  // 标准化一级序号（支持各种分隔符）
  const level1Match = normalized.match(REGEX_PATTERNS.level1);
  if (level1Match) {
    originalPrefix = level1Match[0];
    normalized = normalized.replace(REGEX_PATTERNS.level1, '$1、');
    return { normalized, originalPrefix };
  }

  // 标准化二级序号（统一使用全角括号）
  const level2Match = normalized.match(REGEX_PATTERNS.level2);
  if (level2Match) {
    originalPrefix = level2Match[0];
    normalized = normalized.replace(REGEX_PATTERNS.level2, '（$1）');
    return { normalized, originalPrefix };
  }

  // 标准化三级序号（后面不能是数字）
  const level3Match = normalized.match(REGEX_PATTERNS.level3);
  if (level3Match) {
    originalPrefix = level3Match[1] + '.';
    normalized = level3Match[1] + '.' + level3Match[2];
    return { normalized, originalPrefix };
  }

  // 标准化四级序号（统一使用全角括号）
  const level4Match = normalized.match(REGEX_PATTERNS.level4);
  if (level4Match) {
    originalPrefix = level4Match[0];
    normalized = normalized.replace(REGEX_PATTERNS.level4, '（$1）');
    return { normalized, originalPrefix };
  }

  return { normalized, originalPrefix };
};

// 检测序号类型和层级（改进版：更宽泛的匹配 + 优先级判断）
const detectNumbering = (text: string): NumberingInfo | null => {
  const trimmed = text.trim();

  // 收集所有可能的匹配，然后选择优先级最高的
  const matches: NumberingInfo[] = [];

  // 一级：中文数字 + 各种分隔符
  const level1Match = trimmed.match(REGEX_PATTERNS.level1);
  if (level1Match) {
    matches.push({
      type: 'level1',
      level: 1,
      prefix: level1Match[0],
      numeral: level1Match[1],
      rawText: text
    });
  }

  // 二级：各种括号 + 中文数字
  const level2Match = trimmed.match(REGEX_PATTERNS.level2);
  if (level2Match) {
    matches.push({
      type: 'level2',
      level: 2,
      prefix: level2Match[0],
      numeral: level2Match[1],
      rawText: text
    });
  }

  // 三级：阿拉伯数字 + 各种分隔符（后面不能是数字）
  const level3Match = trimmed.match(REGEX_PATTERNS.level3);
  if (level3Match) {
    matches.push({
      type: 'level3',
      level: 3,
      prefix: level3Match[1] + '.', // 提取数字部分加点
      numeral: level3Match[1],
      rawText: text
    });
  }

  // 四级：各种括号 + 阿拉伯数字
  const level4Match = trimmed.match(REGEX_PATTERNS.level4);
  if (level4Match) {
    matches.push({
      type: 'level4',
      level: 4,
      prefix: level4Match[0],
      numeral: level4Match[1],
      rawText: text
    });
  }

  // 圆圈数字
  const circleMatch = trimmed.match(REGEX_PATTERNS.circle);
  if (circleMatch) {
    matches.push({
      type: 'circle',
      level: 3,
      prefix: circleMatch[0],
      numeral: circleMatch[1],
      rawText: text
    });
  }

  // 章节号
  const chapterMatch = trimmed.match(REGEX_PATTERNS.chapter);
  if (chapterMatch) {
    matches.push({
      type: 'chapter',
      level: 1,
      prefix: chapterMatch[0],
      numeral: chapterMatch[1],
      rawText: text
    });
  }

  // 如果没有匹配，返回 null
  if (matches.length === 0) {
    return null;
  }

  // 如果只有一个匹配，直接返回
  if (matches.length === 1) {
    return matches[0];
  }

  // 如果有多个匹配，选择优先级最高的
  // 优先级规则：
  // 1. 长度最长的（更精确）
  // 2. 层级较低的（一级 > 二级 > 三级 > 四级）
  matches.sort((a, b) => {
    // 先按匹配长度降序
    const lenDiff = b.prefix.length - a.prefix.length;
    if (lenDiff !== 0) return lenDiff;

    // 长度相同，按层级升序（一级优先）
    return a.level - b.level;
  });

  return matches[0];
};

// 计算置信度
const calculateConfidence = (text: string, hasNumbering: boolean, tagName: string): number => {
  if (!hasNumbering) {
    // 无序号标题：基于长度和格式判断
    const trimmed = text.trim();
    if (trimmed.length < 20 && !trimmed.includes('。')) return 0.6;
    return 0.4;
  }

  // 有序号：检查格式规范性
  const trimmed = text.trim();

  // 1.0：标准格式（长度适中，无异常标点）
  if (trimmed.length < 50 && !REGEX_PATTERNS.endsWithPunctuation.test(trimmed)) {
    return 1.0;
  }

  // 0.8：序号正确但格式略有异常（如较长）
  if (trimmed.length < 80) {
    return 0.8;
  }

  // 0.6：序号混乱但可推断
  return 0.6;
};

// 清理标题中的序号前缀（增强版：支持更多变体）
const cleanTitlePrefix = (text: string): string => {
  let cleaned = text.trim();

  // 清理一级序号（各种分隔符）
  cleaned = cleaned.replace(REGEX_PATTERNS.level1, '');

  // 清理二级序号（各种括号）
  cleaned = cleaned.replace(REGEX_PATTERNS.level2, '');

  // 清理三级序号（各种分隔符）
  cleaned = cleaned.replace(/^(\d+)[\.．、,，:：·\s]*/, '');

  // 清理四级序号（各种括号）
  cleaned = cleaned.replace(REGEX_PATTERNS.level4, '');

  // 清理圆圈数字
  cleaned = cleaned.replace(REGEX_PATTERNS.circle, '');

  // 清理章节号
  cleaned = cleaned.replace(REGEX_PATTERNS.chapter, '');

  return cleaned.trim();
};

// 检查文本是否包含多个标题（如"(二)绩效考评  (三)信息化"）- 增强版
const splitMultipleHeadings = (text: string): string[] => {
  const trimmed = text.trim();

  // 先检测第一个标题的层级
  const firstNumbering = detectNumbering(trimmed);
  if (!firstNumbering) return [text];

  // 根据第一个标题的层级选择分割模式
  let splitPattern: RegExp;
  switch (firstNumbering.type) {
    case 'level1':
      splitPattern = /(?=[一二三四五六七八九十百]+[、,，.．·:：\s]+)/g;
      break;
    case 'level2':
      splitPattern = /(?=[(（\[〔【{｝｛]\s*[一二三四五六七八九十百]+\s*[)）\]〕】}｝｛])/g;
      break;
    case 'level3':
      splitPattern = /(?=\d+[\.．、,，:：·\s]+)/g;
      break;
    case 'level4':
      splitPattern = /(?=[(（\[〔【{]\s*\d+\s*[)）\]〕】}])/g;
      break;
    default:
      return [text];
  }

  // 分割文本
  const parts = trimmed.split(splitPattern).filter(part => part.trim());

  // 如果分割后只有一部分，返回原文本
  if (parts.length <= 1) return [text];

  // 验证每个部分是否都是有效的标题
  const validParts = parts.filter(part => {
    const numbering = detectNumbering(part.trim());
    return numbering !== null;
  });

  return validParts.length > 1 ? validParts : [text];
};

// 判断是否包含强制断行词
const hasBreakWord = (text: string): boolean => {
  return REGEX_PATTERNS.endsWithBreakWord.test(text.trim());
};

// 判断是否以正文开头词开始
const isContentStart = (text: string): boolean => {
  return REGEX_PATTERNS.contentStartWords.test(text.trim());
};

// 提取文档开头的标题、日期范围和部门名称
const extractHeaderInfo = (html: string): { title?: string; dateRange?: string; department?: string } => {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');

  // 获取所有文本元素
  const allElements = Array.from(doc.querySelectorAll('h1, h2, h3, h4, h5, h6, p'));

  let title: string | undefined;
  let dateRange: string | undefined;
  let department: string | undefined;

  // 遍历前几个元素，查找标题、日期和部门（只在前5行查找日期）
  for (let i = 0; i < Math.min(allElements.length, 10); i++) {
    const text = allElements[i].textContent?.trim() || '';
    if (!text) continue;

    // 匹配日期范围格式（只在前5行查找）：
    // 1. 12月12日-12月16日
    // 2. （12月12日-12月16日）
    // 3. (12月12日-12月16日)
    // 4. 2024年12月12日-12月16日
    // 5. 2024.12.12-12.16
    if (i < 5 && !dateRange) {
      const dateRangePatterns = [
        // 格式：12月12日-12月16日 或 （12月12日-12月16日）
        /[(（]?\s*(\d{1,2})[月.](\d{1,2})[日]?\s*[-~～]\s*(\d{1,2})[月.](\d{1,2})[日]?\s*[)）]?/,
        // 格式：2024年12月12日-12月16日
        /(\d{4})[年.](\d{1,2})[月.](\d{1,2})[日]?\s*[-~～]\s*(\d{1,2})[月.](\d{1,2})[日]?/,
        // 格式：2024.12.12-12.16 或 2024.12.12-2024.12.16
        /(\d{4})[.](\d{1,2})[.](\d{1,2})\s*[-~～]\s*(?:\d{4}[.])?(\d{1,2})[.](\d{1,2})/,
      ];

      for (const pattern of dateRangePatterns) {
        const dateRangeMatch = text.match(pattern);
        if (dateRangeMatch) {
          // 提取匹配的日期部分，去除多余空格
          dateRange = text.replace(/\s+/g, '');
          break;
        }
      }
      if (dateRange) continue;
    }

    // 匹配周报标题格式：包含"工作周报"、"周报"、"工作总结"等关键词
    const titleMatch = text.match(/(.{2,30}(?:工作周报|周报|工作总结|工作汇报|工作动态))/);
    if (titleMatch && !title && text.length < 50) {
      title = text;
      continue;
    }

    // 匹配其他标题格式：如"4T一周进展专班"、"XXX专班"、"XXX进展"、"一周工作"等
    const otherTitleMatch = text.match(/^([\u4e00-\u9fa5\w]{2,20}(?:专班|进展|工作|情况|报告|简报))$/);
    if (otherTitleMatch && !title && text.length < 30 && !text.includes('。')) {
      title = text;
      continue;
    }

    // 匹配部门名称：
    // 支持格式：XXX科、XXX室、XXX处、XXX部、XXX局、XXX中心、XXX队、XXX所、XXX院等
    // 支持在文本中任意位置出现（不限于开头）
    const deptPatterns = [
      /([\u4e00-\u9fa5]{2,10}(?:科|室|处|部|局|中心|队|所|院))/,
    ];

    for (const pattern of deptPatterns) {
      const deptMatch = text.match(pattern);
      if (deptMatch && !department && text.length < 20) {
        department = deptMatch[1];
        break;
      }
    }
    if (department) continue;

    // 如果没有匹配到关键词，但文本较短且在前几个元素中，可能是标题
    if (!title && text.length > 5 && text.length < 50 && !text.match(/^\d/) && !text.includes('。') && !text.includes('科') && !text.includes('室')) {
      // 排除纯数字、包含句号的文本、部门名称
      title = text;
    }
  }

  return { title, dateRange, department };
};

const DocumentImport = ({ onImportComplete }: DocumentImportProps) => {
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isParsing, setIsParsing] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);
  const [parseStats, setParseStats] = useState<{ total: number; recognized: number } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => setIsDragging(false);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFile(files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFile(files[0]);
    }
  };

  const handleFile = (file: File) => {
    setParseError(null);
    setParseStats(null);
    // 只支持真正能解析的格式
    const allowedExtensions = ['.docx', '.txt'];
    const fileExt = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();

    if (!allowedExtensions.includes(fileExt)) {
      setParseError(`不支持的文件格式，请使用以下格式之一：${allowedExtensions.join('、')}`);
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setParseError('文件大小超过 10MB 限制');
      return;
    }

    setSelectedFile(file);
    
    // 根据文件类型选择解析方式
    if (fileExt === '.docx') {
      parseDocx(file);
    } else if (fileExt === '.txt') {
      parseTextFile(file);
    }
  };

  const parseDocx = async (file: File) => {
    setIsParsing(true);
    setParseError(null);

    try {
      const arrayBuffer = await file.arrayBuffer();

      // 解析 docx 为 HTML
      const result = await mammoth.convertToHtml({ arrayBuffer });
      const html = result.value;

      console.log('转换后的HTML:', html.substring(0, 3000));

      // 提取文档开头的标题、日期和部门
      const headerInfo = extractHeaderInfo(html);
      console.log('提取的标题:', headerInfo.title);
      console.log('提取的日期范围:', headerInfo.dateRange);
      console.log('提取的部门:', headerInfo.department);

      // 解析 HTML 生成四级结构（排除已提取的标题、日期、部门）
      const sections = parseHtmlToSections(html, headerInfo);

      if (sections.length === 0) {
        setParseError('未能从文档中识别出有效内容结构');
        setIsParsing(false);
        return;
      }

      // 导入成功，传递解析结果（包括标题、日期和部门）
      onImportComplete(sections, headerInfo.title, headerInfo.dateRange, headerInfo.department);
      setSelectedFile(null);
    } catch (error) {
      console.error('解析失败:', error);
      setParseError('文档解析失败，请检查文件格式是否正确');
    } finally {
      setIsParsing(false);
    }
  };

  // 解析文本文件（.txt, .rtf, .wps, .doc, .odt 等）
  const parseTextFile = async (file: File) => {
    setIsParsing(true);
    setParseError(null);

    try {
      const text = await file.text();
      
      // 将文本转换为简单的 HTML 格式（按段落分割）
      const paragraphs = text
        .split(/\r?\n/)
        .map(line => line.trim())
        .filter(line => line.length > 0);
      
      const html = paragraphs.map(p => `<p>${escapeHtml(p)}</p>`).join('');
      
      console.log('文本文件转换后的HTML:', html.substring(0, 3000));

      // 提取文档开头的标题、日期和部门
      const headerInfo = extractHeaderInfo(html);
      console.log('提取的标题:', headerInfo.title);
      console.log('提取的日期范围:', headerInfo.dateRange);
      console.log('提取的部门:', headerInfo.department);

      // 解析 HTML 生成四级结构
      const sections = parseHtmlToSections(html, headerInfo);

      if (sections.length === 0) {
        setParseError('未能从文档中识别出有效内容结构');
        setIsParsing(false);
        return;
      }

      // 导入成功
      onImportComplete(sections, headerInfo.title, headerInfo.dateRange, headerInfo.department);
      setSelectedFile(null);
    } catch (error) {
      console.error('文本解析失败:', error);
      setParseError('文档解析失败，请检查文件内容是否正确');
    } finally {
      setIsParsing(false);
    }
  };

  // HTML 转义函数
  const escapeHtml = (text: string): string => {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  };

  // 合并错误换行的标题（增强版：更智能的判断）
  const mergeBrokenTitles = (blocks: TextBlock[]): TextBlock[] => {
    const merged: TextBlock[] = [];

    for (let i = 0; i < blocks.length; i++) {
      const current = blocks[i];

      // 如果当前块有序号且不是最后一个块
      if (current.hasNumbering && i < blocks.length - 1) {
        const next = blocks[i + 1];

        // 检查是否需要合并（改进的判断逻辑）
        const shouldMerge =
          !next.hasNumbering &&  // 下一行无序号
          !REGEX_PATTERNS.endsWithPunctuation.test(current.text) &&  // 当前行不以标点结尾
          !isContentStart(next.text) &&  // 下一行不以正文开头词开始
          next.text.length < 60 &&  // 下一行长度适中（放宽限制）
          !hasBreakWord(current.text) &&  // 不包含强制断行词
          current.confidence > 0.6;  // 当前行置信度较高

        if (shouldMerge) {
          // 合并标题
          const mergedText = current.text + next.text;
          const mergedBlock: TextBlock = {
            ...current,
            text: mergedText,
            rawText: current.rawText + '\n' + next.rawText,
            confidence: calculateConfidence(mergedText, true, current.tagName)
          };
          merged.push(mergedBlock);
          i++; // 跳过下一行
          continue;
        }
      }

      // 检查强制断行词
      if (hasBreakWord(current.text)) {
        // 在断行词处分割
        const breakWordMatch = current.text.match(REGEX_PATTERNS.endsWithBreakWord);
        if (breakWordMatch) {
          const breakIndex = current.text.indexOf(breakWordMatch[0]) + breakWordMatch[0].length;
          const titlePart = current.text.substring(0, breakIndex);
          const contentPart = current.text.substring(breakIndex).trim();

          // 添加标题部分
          merged.push({
            ...current,
            text: titlePart,
            rawText: titlePart,
            confidence: calculateConfidence(titlePart, current.hasNumbering, current.tagName)
          });

          // 如果有内容部分，作为正文添加
          if (contentPart) {
            merged.push({
              text: contentPart,
              rawText: contentPart,
              tagName: 'p',
              hasNumbering: false,
              numbering: null,
              confidence: 0.95
            });
          }
          continue;
        }
      }

      merged.push(current);
    }

    return merged;
  };

  // 推断并填补缺失的层级
  const inferMissingLevels = (items: ProcessedItem[]): ProcessedItem[] => {
    const result: ProcessedItem[] = [];
    let lastLevel = 0;

    for (const item of items) {
      const currentLevel = item.level;

      // 检查是否有层级跳跃
      if (currentLevel > lastLevel + 1) {
        // 需要填补缺失的层级
        for (let missingLevel = lastLevel + 1; missingLevel < currentLevel; missingLevel++) {
          // 创建虚拟标题
          const virtualItem: ProcessedItem = {
            text: getVirtualTitleText(missingLevel),
            level: missingLevel,
            numbering: null,
            confidence: 0.5,
            isVirtual: true,
            note: `自动填补缺失的${missingLevel}级标题`
          };
          result.push(virtualItem);
        }
      }

      result.push(item);
      lastLevel = currentLevel;
    }

    return result;
  };

  // 获取虚拟标题文本
  const getVirtualTitleText = (level: number): string => {
    switch (level) {
      case 1: return '一、（未命名一级标题）';
      case 2: return '（一）（内容承上）';
      case 3: return '1.（内容承上）';
      case 4: return '（1）（内容承上）';
      default: return '（未命名）';
    }
  };

  const parseHtmlToSections = (html: string, headerInfo?: { title?: string; dateRange?: string; department?: string }): Section[] => {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');
    let currentId = Date.now();

    // 收集所有段落
    const allElements = Array.from(doc.querySelectorAll('h1, h2, h3, h4, h5, h6, p, li'));

    // 第一步：收集所有文本块
    const rawBlocks: TextBlock[] = [];

    allElements.forEach((el) => {
      const text = el.textContent?.trim() || '';
      if (!text) return;

      // 排除已提取的标题、日期、部门
      if (headerInfo) {
        // 如果文本完全匹配标题、日期或部门，跳过
        if (headerInfo.title && text === headerInfo.title) return;
        if (headerInfo.dateRange && text === headerInfo.dateRange) return;
        if (headerInfo.department && text === headerInfo.department) return;
        
        // 如果文本包含标题或日期（可能是组合文本），尝试清理
        let cleanedText = text;
        if (headerInfo.title) {
          cleanedText = cleanedText.replace(headerInfo.title, '');
        }
        if (headerInfo.dateRange) {
          cleanedText = cleanedText.replace(headerInfo.dateRange, '');
        }
        if (headerInfo.department) {
          cleanedText = cleanedText.replace(headerInfo.department, '');
        }
        
        // 如果清理后文本为空或只剩空白，跳过
        if (!cleanedText.trim()) return;
      }

      const tagName = el.tagName.toLowerCase();
      
      // 检查是否包含多个标题，如果是则分割
      const splitTexts = splitMultipleHeadings(text);
      
      splitTexts.forEach(splitText => {
        const numbering = detectNumbering(splitText);
        const hasNumbering = numbering !== null;
        const confidence = calculateConfidence(splitText, hasNumbering, tagName);

        // 标准化序号
        const { normalized } = normalizeNumbering(splitText);

        rawBlocks.push({
          text: normalized,
          rawText: splitText,
          tagName,
          hasNumbering,
          numbering,
          confidence
        });
      });
    });

    console.log('原始文本块:', rawBlocks);

    // 第二步：合并错误换行的标题
    const mergedBlocks = mergeBrokenTitles(rawBlocks);
    console.log('合并后的文本块:', mergedBlocks);

    // 验证层级跳跃和序号连续性（新增）
  const validateHierarchy = (blocks: TaggedBlock[]): TaggedBlock[] => {
    const validated = [...blocks];
    const levelCounters: Record<number, { current: number; type: string }> = {
      1: { current: 0, type: '' },
      2: { current: 0, type: '' },
      3: { current: 0, type: '' },
      4: { current: 0, type: '' }
    };

    // 中文数字映射
    const chineseNumMap: Record<string, number> = {
      '一': 1, '二': 2, '三': 3, '四': 4, '五': 5, '六': 6, '七': 7, '八': 8, '九': 9, '十': 10,
      '十一': 11, '十二': 12, '十三': 13, '十四': 14, '十五': 15, '十六': 16, '十七': 17, '十八': 18, '十九': 19, '二十': 20
    };

    validated.forEach((block, index) => {
      if (!block.isHeading) return;

      const level = block.level;
      const numbering = block.numbering;

      if (numbering && numbering.type.startsWith('level')) {
        // 检查序号连续性
        const numeral = numbering.numeral;
        let expectedNum = 0;

        if (level === 1 || level === 2) {
          // 一级和二级使用中文数字
          expectedNum = chineseNumMap[numeral] || 0;
        } else {
          // 三级和四级使用阿拉伯数字
          expectedNum = parseInt(numeral);
        }

        const counter = levelCounters[level];

        // 如果是新的层级开始，重置计数器
        if (index > 0) {
          const prevBlock = validated[index - 1];
          if (prevBlock.isHeading && prevBlock.level < level) {
            // 前一个标题层级更高，重置当前层级计数器
            counter.current = 0;
            counter.type = numbering.type;
          }
        }

        // 检查序号是否连续
        counter.current++;
        if (expectedNum !== counter.current && expectedNum !== counter.current + 1) {
          // 序号不连续，记录警告
          console.warn(`序号不连续: 第${index}个标题，层级${level}，期望序号${counter.current}，实际序号${expectedNum}`);
        }
      }
    });

    return validated;
  };

    // 第三步：标记每个块是标题还是正文，并收集内容
    interface TaggedBlock extends TextBlock {
      isHeading: boolean;
      level: number;
    }

    // 处理冒号分隔的标题和内容
    const processedBlocks: TextBlock[] = [];
    mergedBlocks.forEach(block => {
      // 检查是否包含冒号分隔（如 "(一)市民云60%：完成私有云..."）
      const colonMatch = block.text.match(/^(.+?)[：:](.+)$/);
      if (colonMatch && block.hasNumbering) {
        const titlePart = colonMatch[1].trim();
        const contentPart = colonMatch[2].trim();
        
        // 提取进度百分比（如 "60%"）
        const progressMatch = titlePart.match(/(\d+)%/);
        const titleWithoutProgress = titlePart.replace(/\s*\d+%\s*$/, '').trim();
        
        // 添加标题块
        processedBlocks.push({
          ...block,
          text: titleWithoutProgress,
          rawText: titleWithoutProgress,
          hasProgress: !!progressMatch,
          progress: progressMatch ? parseInt(progressMatch[1]) : 0
        });
        
        // 添加内容块
        processedBlocks.push({
          text: contentPart,
          rawText: contentPart,
          tagName: 'p',
          hasNumbering: false,
          numbering: null,
          confidence: 0.9
        });
      } else {
        processedBlocks.push(block);
      }
    });

    const taggedBlocks: TaggedBlock[] = processedBlocks.map((block, index) => {
      // 判断是否为标题
      const isHeading =
        block.hasNumbering ||
        block.tagName.startsWith('h') ||
        (block.text.length < 30 && !block.text.includes('。'));

      // 确定层级（优先级：序号格式 > HTML标签 > 上下文推断）
      let level = 1;

      if (block.numbering) {
        // 如果有序号，优先使用序号的层级
        level = block.numbering.level;
      } else if (block.tagName.startsWith('h')) {
        // 如果没有序号但有HTML标签，使用标签层级
        level = Math.min(parseInt(block.tagName[1]), 4);
      } else if (isHeading && index > 0) {
        // 如果判断为标题但没有序号和标签，根据上下文推断
        // 查找前一个标题的层级，默认为同级或下一级
        const prevHeadings = processedBlocks.slice(0, index).reverse()
          .filter(b => b.hasNumbering || b.tagName.startsWith('h'));

        if (prevHeadings.length > 0) {
          const prevHeading = prevHeadings[0];
          const prevLevel = prevHeading.numbering?.level ||
            (prevHeading.tagName.startsWith('h') ? parseInt(prevHeading.tagName[1]) : 1);
          // 默认保持同级
          level = prevLevel;
        }
      }

      return {
        ...block,
        isHeading,
        level
      };
    });

    console.log('标记后的块:', taggedBlocks);

    // 验证层级跳跃和序号连续性
    const validatedBlocks = validateHierarchy(taggedBlocks);
    console.log('验证后的块:', validatedBlocks);

    // 第四步：将正文内容关联到对应的标题
    interface SectionWithContent {
      item: ProcessedItem;
      content: string[];
      children: SectionWithContent[];
    }

    const sectionStack: SectionWithContent[] = [];
    const rootSections: SectionWithContent[] = [];
    let currentContent: string[] = [];

    validatedBlocks.forEach((block, index) => {
      if (block.isHeading) {
        // 如果有累积的内容，放入上一个标题
        if (currentContent.length > 0 && sectionStack.length > 0) {
          const lastSection = sectionStack[sectionStack.length - 1];
          lastSection.content.push(...currentContent);
          currentContent = [];
        }

        // 创建新标题
        const newSection: SectionWithContent = {
          item: {
            text: block.text,
            level: block.level,
            numbering: block.numbering,
            confidence: block.confidence,
            hasProgress: block.hasProgress,
            progress: block.progress,
            isVirtual: block.isVirtual,
            note: block.note
          },
          content: [],
          children: []
        };

        // 确定父级
        while (sectionStack.length > 0 && 
               sectionStack[sectionStack.length - 1].item.level >= block.level) {
          sectionStack.pop();
        }

        if (sectionStack.length === 0) {
          rootSections.push(newSection);
        } else {
          sectionStack[sectionStack.length - 1].children.push(newSection);
        }

        sectionStack.push(newSection);
      } else {
        // 累积正文内容
        currentContent.push(block.text);
      }
    });

    // 处理最后的内容
    if (currentContent.length > 0 && sectionStack.length > 0) {
      const lastSection = sectionStack[sectionStack.length - 1];
      lastSection.content.push(...currentContent);
    }

    // 第五步：填补缺失层级并转换为 Section 结构
    const convertToSections = (sectionsWithContent: SectionWithContent[]): Section[] => {
      const result: Section[] = [];

      sectionsWithContent.forEach(sec => {
        const cleanedTitle = cleanTitlePrefix(sec.item.text);
        const contentText = sec.content.join('\n');

        const newSection: Section = {
          id: currentId++,
          title: cleanedTitle,
          level: sec.item.level as 1 | 2 | 3 | 4,
          content: contentText,
          hasProgress: sec.item.hasProgress || false,
          progress: sec.item.progress || 0,
          customColor: null,
          showPrefix: true,
          children: convertToSections(sec.children)
        };

        result.push(newSection);
      });

      return result;
    };

    const sections = convertToSections(rootSections);

    // 第六步：填补缺失层级（只在父子关系中填补，不在同级之间填补）
    const fillMissingLevels = (sections: Section[], parentLevel: number = 0): Section[] => {
      return sections.map(section => {
        const expectedLevel = parentLevel + 1;
        
        // 如果当前标题的层级比预期层级高（跳跃了），才需要填补
        // 但只填补一次，将当前标题降级到预期层级
        let adjustedSection = section;
        if (section.level > expectedLevel && section.level <= 4) {
          // 不插入虚拟标题，而是将当前标题降级到正确的层级
          adjustedSection = {
            ...section,
            level: expectedLevel as 1 | 2 | 3 | 4
          };
        }

        // 递归处理子级，传入调整后的层级
        if (adjustedSection.children && adjustedSection.children.length > 0) {
          adjustedSection.children = fillMissingLevels(adjustedSection.children, adjustedSection.level);
        }

        return adjustedSection;
      });
    };

    const finalSections = fillMissingLevels(sections);

    // 统计
    const headingCount = validatedBlocks.filter(b => b.isHeading).length;
    setParseStats({
      total: rawBlocks.length,
      recognized: headingCount
    });

    console.log('最终解析的板块:', finalSections);

    return finalSections;
  };

  const clearFile = () => {
    setSelectedFile(null);
    setParseError(null);
    setParseStats(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-8 animate-fade-in">
      <div className="tool-surface mb-6 bg-[linear-gradient(180deg,rgba(255,255,255,1),rgba(247,250,252,0.98))] dark:bg-slate-900 px-6 py-5">
        <div className="tool-section-title">文档导入</div>
        <p className="mt-1 text-sm text-muted-foreground">支持 Word (.docx) 及纯文本 (.txt) 格式，自动识别四级结构并回填到编辑器。</p>
      </div>

      <div className="tool-surface p-8">
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`rounded-[24px] p-12 text-center border-2 border-dashed transition-all duration-300 ${
            isDragging
              ? 'border-primary bg-secondary'
              : 'border-primary/25 bg-[rgba(245,249,255,0.78)] dark:bg-slate-900/60 hover:border-primary/40'
          }`}
        >
          <div className="w-20 h-20 rounded-[22px] flex items-center justify-center mx-auto mb-5 border border-primary/10"
            style={{ background: 'linear-gradient(180deg, rgba(219,234,254,0.95), rgba(239,246,255,1))' }}>
            {isParsing ? (
              <Loader2 className="w-8 h-8 text-primary animate-spin" />
            ) : (
              <Upload className="w-8 h-8 text-primary" />
            )}
          </div>

          {isParsing ? (
            <>
              <h3 className="text-lg font-semibold text-foreground mb-2">正在解析文档...</h3>
              <p className="text-sm text-muted-foreground">正在智能识别文档层级结构</p>
            </>
          ) : selectedFile ? (
            <>
              <div className="flex items-center justify-center gap-2 mb-3">
                <FileText className="w-5 h-5 text-primary" />
                <span className="text-lg font-semibold text-foreground">{selectedFile.name}</span>
                <button
                  onClick={clearFile}
                  className="p-1 hover:bg-muted rounded-full transition"
                >
                  <X className="w-4 h-4 text-muted-foreground" />
                </button>
              </div>
              <p className="text-sm text-muted-foreground">
                文件大小: {(selectedFile.size / 1024).toFixed(1)} KB
              </p>
            </>
          ) : (
            <>
              <h3 className="text-lg font-semibold text-foreground mb-2">拖拽文件到此处上传</h3>
              <p className="text-sm text-muted-foreground mb-5">支持 .docx / .txt 格式，单文件 &lt; 10MB</p>
            </>
          )}

          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            accept=".docx,.txt"
            onChange={handleFileSelect}
          />

          {!isParsing && !selectedFile && (
            <button
              onClick={() => fileInputRef.current?.click()}
              className="rounded-xl px-8 py-2.5 font-medium text-white shadow-sm transition hover:opacity-90"
              style={{ background: 'var(--gradient-primary)' }}
            >
              选择文件
            </button>
          )}
        </div>

        {parseError && (
          <div className="mt-4 rounded-2xl border border-destructive/20 bg-destructive/10 p-4">
            <p className="text-sm text-destructive">{parseError}</p>
          </div>
        )}

        {parseStats && (
          <div className="mt-4 rounded-2xl border border-primary/20 bg-primary/10 p-4">
            <p className="text-sm text-primary">
              识别完成：共 {parseStats.total} 个段落，成功识别 {parseStats.recognized} 个层级标题
            </p>
          </div>
        )}

        <div className="mt-6 rounded-2xl border border-border bg-[rgba(248,250,252,0.9)] dark:bg-slate-900/65 p-4">
          <h4 className="text-sm font-medium text-foreground mb-2">智能识别规则（GB/T 9704-2012）</h4>
          <p className="text-xs text-muted-foreground leading-relaxed">
            • <strong>一级标题</strong>：中文数字 + 顿号（一、二、三、）<br/>
            • <strong>二级标题</strong>：括号中文数字（（一）（二））<br/>
            • <strong>三级标题</strong>：阿拉伯数字 + 点（1. 2. 3.）<br/>
            • <strong>四级标题</strong>：括号阿拉伯数字（（1）（2））<br/>
            • <strong>智能合并</strong>：自动修复错误换行的标题<br/>
            • <strong>层级填补</strong>：自动推断并填补缺失的层级
          </p>
        </div>
      </div>
    </div>
  );
};

export default DocumentImport;
