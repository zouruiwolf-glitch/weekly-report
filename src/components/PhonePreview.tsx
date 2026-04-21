import { Section, ColorScheme, getLevelPrefix, getProgressColor, TemplateStyle, COLORFUL_SECTION_COLORS } from '@/lib/report-types';
import { ReportData } from '@/lib/report-types';
import { useMemo } from 'react';

interface PhonePreviewProps {
  reportData: ReportData;
  scheme: ColorScheme;
  bannerImage: string | null;
  templateStyle?: TemplateStyle | null;
}

// 为不同层级生成不同的背景色 - 优化对比度
const getLevelBgColor = (depth: number, baseColor: string): string => {
  // 根据深度调整背景透明度 - 使用更 subtle 的背景
  const opacity = [0.04, 0.03, 0.05, 0.03][depth] || 0.03;
  return `${baseColor}${Math.round(opacity * 255).toString(16).padStart(2, '0')}`;
};

// 获取层级的边框颜色 - 增强视觉层次
const getLevelBorderColor = (depth: number, baseColor: string): string => {
  const opacity = [0.7, 0.6, 0.5, 0.4][depth] || 0.4;
  return `${baseColor}${Math.round(opacity * 255).toString(16).padStart(2, '0')}`;
};

// 获取卡片圆角 - 使用更现代的圆角系统
const getCardBorderRadius = (depth: number, templateStyle?: TemplateStyle | null): string => {
  if (!templateStyle) {
    // 默认使用更柔和的圆角
    return ['12px', '10px', '8px', '6px'][depth] || '6px';
  }
  const baseRadius = parseInt(templateStyle.borderRadius);
  const radiusMap: Record<string, string[]> = {
    'rounded': [`${baseRadius}px`, `${baseRadius * 0.85}px`, `${baseRadius * 0.7}px`, `${baseRadius * 0.6}px`],
    'square': ['6px', '4px', '3px', '2px'],
    'pill': [`${baseRadius}px`, `${baseRadius * 0.8}px`, '14px', '10px'],
  };
  return radiusMap[templateStyle.cardStyle]?.[depth] || '6px';
};

// 获取阴影样式 - 使用更精致的阴影层次
const getShadowStyle = (depth: number, templateStyle?: TemplateStyle | null): string => {
  if (!templateStyle || templateStyle.shadowIntensity === 'none') return 'none';
  const shadows = {
    light: [
      '0 1px 3px rgba(0,0,0,0.04), 0 1px 2px rgba(0,0,0,0.02)',
      '0 1px 2px rgba(0,0,0,0.03)',
      'none',
      'none'
    ],
    medium: [
      '0 4px 6px -1px rgba(0,0,0,0.05), 0 2px 4px -2px rgba(0,0,0,0.03)',
      '0 3px 4px -1px rgba(0,0,0,0.04), 0 1px 2px -1px rgba(0,0,0,0.02)',
      '0 2px 3px -1px rgba(0,0,0,0.03)',
      'none'
    ],
    heavy: [
      '0 10px 15px -3px rgba(0,0,0,0.08), 0 4px 6px -4px rgba(0,0,0,0.04)',
      '0 6px 8px -2px rgba(0,0,0,0.06), 0 2px 4px -2px rgba(0,0,0,0.03)',
      '0 3px 5px -1px rgba(0,0,0,0.04)',
      '0 1px 3px rgba(0,0,0,0.02)'
    ],
  };
  return shadows[templateStyle.shadowIntensity]?.[depth] || 'none';
};

// 获取多彩板块的颜色配置 - 根据模板类型返回不同的配色方案
const getColorfulSectionStyle = (sectionIndex: number, templateId?: string) => {
  // 根据模板类型选择配色方案
  let colorPalette: typeof COLORFUL_SECTION_COLORS;
  
  switch (templateId) {
    case 'vibrant':
      // 活力多彩 - 使用高饱和度配色
      colorPalette = COLORFUL_SECTION_COLORS.slice(0, 8);
      break;
    case 'pastel':
      // 柔和马卡龙 - 使用低饱和度配色
      colorPalette = COLORFUL_SECTION_COLORS.slice(8, 13);
      break;
    case 'nature':
      // 自然清新 - 使用绿色系
      colorPalette = COLORFUL_SECTION_COLORS.slice(13, 17);
      break;
    case 'sunset':
      // 日落暖橙 - 使用暖色调
      colorPalette = COLORFUL_SECTION_COLORS.slice(17, 21);
      break;
    case 'ocean':
      // 海洋深蓝 - 使用蓝色系
      colorPalette = COLORFUL_SECTION_COLORS.slice(21, 25);
      break;
    default:
      // 默认使用全部配色
      colorPalette = COLORFUL_SECTION_COLORS;
  }
  
  const colorConfig = colorPalette[sectionIndex % colorPalette.length];
  return {
    backgroundColor: colorConfig.bg,
    borderColor: colorConfig.border,
    headerColor: colorConfig.header,
    leftBorderColor: colorConfig.header,
  };
};

// 获取文本颜色 - 确保 WCAG 对比度
const getTextColor = (depth: number, isDarkTheme: boolean): string => {
  if (isDarkTheme) {
    return ['#f1f5f9', '#e2e8f0', '#cbd5e1', '#94a3b8'][depth] || '#94a3b8';
  }
  // 确保对比度 >= 4.5:1
  return ['#1e293b', '#334155', '#475569', '#64748b'][depth] || '#64748b';
};

// 获取内容文本颜色
const getContentTextColor = (depth: number, isDarkTheme: boolean): string => {
  if (isDarkTheme) {
    return ['#cbd5e1', '#94a3b8', '#94a3b8', '#94a3b8'][depth] || '#94a3b8';
  }
  // 确保对比度 >= 4.5:1
  return ['#374151', '#4b5563', '#52525b', '#52525b'][depth] || '#52525b';
};

const PhonePreview = ({ reportData, scheme, bannerImage, templateStyle }: PhonePreviewProps): JSX.Element => {
  // 使用 useMemo 缓存计算，避免每次渲染重新计算
  const sectionIndexMap = useMemo(() => {
    const map = new Map<number, number>();
    let topLevelIndex = 0;
    const buildIndexMap = (sections: Section[], depth: number) => {
      sections.forEach((section) => {
        if (depth === 0) {
          map.set(section.id, topLevelIndex++);
        }
        if (section.children?.length) {
          buildIndexMap(section.children, depth + 1);
        }
      });
    };
    buildIndexMap(reportData.sections, 0);
    return map;
  }, [reportData.sections]);

  // 递归渲染板块 - 由于递归特性，不使用 useCallback
  const renderSection = (section: Section, idx: number, depth: number): JSX.Element => {
    const color = section.customColor || scheme.colors[Math.min(depth, 3)];
    const prefix = section.showPrefix !== false ? getLevelPrefix(depth, idx) : '';
    const borderRadius = getCardBorderRadius(depth, templateStyle);
    const boxShadow = getShadowStyle(depth, templateStyle);

    // 多彩模板特殊处理 - 一级板块使用独立配色（但用户自定义颜色优先级更高）
    const colorfulTemplateIds = ['vibrant', 'pastel', 'nature', 'sunset', 'ocean'];
    const isColorfulTemplate = templateStyle && colorfulTemplateIds.includes(templateStyle.id);
    const sectionTopLevelIndex = sectionIndexMap.get(section.id) ?? 0;
    const colorfulStyle = isColorfulTemplate && depth === 0 && !section.customColor
      ? getColorfulSectionStyle(sectionTopLevelIndex, templateStyle?.id)
      : null;

    // 深色科技模板特殊处理
    const isDarkTechTemplate = templateStyle?.id === 'darktech';
    const darkTechStyle = isDarkTechTemplate ? getDarkTechSectionStyle(depth) : null;
    
    // 判断是否为深色主题
    const isDarkTheme = isDarkTechTemplate || templateStyle?.id === 'neon';

    if (depth === 0) {
      return (
        <div 
          key={section.id} 
          data-section-id={section.id} 
          className="px-3 py-3 mb-4 border overflow-hidden transition-all duration-200 hover:shadow-md"
          style={{ 
            backgroundColor: darkTechStyle ? darkTechStyle.backgroundColor : 
              (colorfulStyle ? colorfulStyle.backgroundColor : getLevelBgColor(0, color)),
            borderColor: darkTechStyle ? darkTechStyle.borderColor : 
              (colorfulStyle ? colorfulStyle.borderColor : getLevelBorderColor(0, color)),
            borderLeftWidth: '4px',
            borderLeftColor: colorfulStyle ? colorfulStyle.leftBorderColor : color,
            borderRadius,
            boxShadow,
          }}
        >
          <div className="mb-2.5" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h2 className="font-bold text-[16px] leading-tight"
              style={{ color: darkTechStyle ? darkTechStyle.titleColor :
                (colorfulStyle ? colorfulStyle.headerColor : color), margin: 0, display: 'flex', alignItems: 'center' }}>
              <span className="w-1.5 h-5 rounded-full flex-shrink-0"
                style={{ background: colorfulStyle ? colorfulStyle.headerColor : color, marginRight: '8px' }} />
              <span className="max-w-[280px]" style={{ overflow: 'visible', textOverflow: 'clip', whiteSpace: 'normal', wordWrap: 'break-word' }} title={`${prefix}${section.title}`}>{prefix}{section.title}</span>
            </h2>
            {section.hasProgress && (
              <span className="text-[12px] font-bold flex-shrink-0 ml-2"
                style={{
                  color: getProgressColor(section.progress),
                }}
              >
                整体进度：{section.progress}%
              </span>
            )}
          </div>
          {section.content && (
            <p className="text-[14px] leading-[1.6] mb-2 whitespace-pre-wrap"
              style={{ color: getContentTextColor(0, isDarkTheme) }}>
              {section.content}
            </p>
          )}
          {section.children?.map((c, i) => renderSection(c, i, 1))}
        </div>
      );
    }
    if (depth === 1) {
      return (
        <div 
          key={section.id} 
          data-section-id={section.id} 
          className="px-2.5 py-2.5 mb-3 ml-1.5 border transition-all duration-200 hover:shadow-sm"
          style={{ 
            backgroundColor: darkTechStyle ? darkTechStyle.backgroundColor : getLevelBgColor(1, color),
            borderColor: darkTechStyle ? darkTechStyle.borderColor : getLevelBorderColor(1, color),
            borderRadius,
            boxShadow,
          }}
        >
          <div className="mb-2" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h3 className="text-[14px] font-semibold leading-tight"
              style={{ color: darkTechStyle ? darkTechStyle.titleColor : color, margin: 0, display: 'flex', alignItems: 'center' }}>
              <span className="max-w-[260px]" style={{ overflow: 'visible', textOverflow: 'clip', whiteSpace: 'normal', wordWrap: 'break-word' }} title={`${prefix}${section.title}`}>{prefix}{section.title}</span>
            </h3>
            {section.hasProgress && (
              <span className="text-[11px] font-bold flex-shrink-0 ml-2"
                style={{
                  color: getProgressColor(section.progress),
                }}
              >
                整体进度：{section.progress}%
              </span>
            )}
          </div>
          {section.content && (
            <p className="text-[13px] leading-[1.6] mb-1.5 whitespace-pre-wrap"
              style={{ color: getContentTextColor(1, isDarkTheme) }}>
              {section.content}
            </p>
          )}
          {section.children?.map((c, i) => renderSection(c, i, 2))}
        </div>
      );
    }
    if (depth === 2) {
      return (
        <div
          key={section.id}
          data-section-id={section.id}
          className="px-2 py-2 mb-2 ml-3 border transition-all duration-200"
          style={{
            backgroundColor: darkTechStyle ? darkTechStyle.backgroundColor : getLevelBgColor(2, color),
            borderColor: darkTechStyle ? darkTechStyle.borderColor : getLevelBorderColor(2, color),
            borderRadius,
            boxShadow,
          }}
        >
          <div className="mb-1.5" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <span className="text-[13px] font-semibold leading-tight"
              style={{ color: darkTechStyle ? darkTechStyle.titleColor : color }}>
              {prefix}{section.title}
            </span>
            {section.hasProgress && (
              <span className="text-[11px] font-bold flex-shrink-0 ml-2"
                style={{
                  color: getProgressColor(section.progress),
                }}
              >
                整体进度：{section.progress}%
              </span>
            )}
          </div>
          {section.content && (
            <p className="text-[13px] leading-[1.6] mb-1 whitespace-pre-wrap"
              style={{ color: getContentTextColor(2, isDarkTheme) }}>
              {section.content}
            </p>
          )}
          {section.children?.map((c, i) => renderSection(c, i, 3))}
        </div>
      );
    }
    // depth 3 (level 4)
    return (
      <div
        key={section.id}
        data-section-id={section.id}
        className="px-2 py-1.5 mb-1.5 ml-4 border transition-all duration-200"
        style={{
          backgroundColor: darkTechStyle ? darkTechStyle.backgroundColor : getLevelBgColor(3, color),
          borderColor: darkTechStyle ? darkTechStyle.borderColor : getLevelBorderColor(3, color),
          borderRadius,
          boxShadow,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span className="text-[13px] font-semibold leading-tight flex-1"
            style={{ color: darkTechStyle ? darkTechStyle.titleColor : color }}>
            {prefix}{section.title}
          </span>
          {section.hasProgress && (
            <span className="text-[11px] font-bold flex-shrink-0"
              style={{
                color: getProgressColor(section.progress),
              }}>
              整体进度：{section.progress}%
            </span>
          )}
        </div>
        {section.content && (
          <p className="text-[13px] leading-[1.6] mt-1 whitespace-pre-wrap"
            style={{ color: getContentTextColor(3, isDarkTheme) }}>
            {section.content}
          </p>
        )}
      </div>
    );
  };

  const renderProgress = (section: Section, color: string) => {
    const p = section.progress || 0;
    return (
      <div className="my-1 flex items-center gap-2">
        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md" 
          style={{ 
            color: getProgressColor(p),
            backgroundColor: `${getProgressColor(p)}15`
          }}
        >
          {p}%
        </span>
      </div>
    );
  };

  // 获取背景样式
  const getBackgroundStyle = () => {
    if (bannerImage) {
      return { background: `url(${bannerImage}) center/cover` };
    }
    return { background: scheme.bannerGradient };
  };

  // 获取内容区域背景色
  const getContentBgColor = () => {
    if (templateStyle?.id === 'candy') return '#FFF5F7';
    if (templateStyle?.id === 'neon') return '#0a0a0a';
    if (templateStyle?.id === 'morandi') return '#F8F9FA';
    if (templateStyle?.id === 'colorful') return '#f8fafc';
    if (templateStyle?.id === 'darktech') return '#1e293b';
    return '#ffffff';
  };

  // 获取深色科技模板的板块样式
  const getDarkTechSectionStyle = (depth: number) => {
    if (depth === 0) {
      return {
        backgroundColor: '#252f47',
        borderColor: '#334155',
        titleColor: '#f1f5f9',
        contentColor: '#cbd5e1',
      };
    }
    return {
      backgroundColor: '#1e293b',
      borderColor: '#334155',
      titleColor: '#e2e8f0',
      contentColor: '#94a3b8',
    };
  };

  return (
    <div className="phone-preview">
      <div className="phone-preview-inner" style={{ width: '375px', boxSizing: 'border-box' }}>
        {/* Banner */}
        <div
          className="text-center px-6 py-8 relative overflow-hidden"
          style={{
            ...getBackgroundStyle(),
            color: 'white',
            width: '375px',
            boxSizing: 'border-box',
          }}
        >
          {/* 装饰图案 - 根据模板样式变化 */}
          {(!templateStyle || templateStyle.usePatterns) && (
            <>
              <div className="absolute -right-8 -top-8 w-32 h-32 rounded-full opacity-10" style={{ background: 'white' }} />
              <div className="absolute -left-6 -bottom-6 w-24 h-24 rounded-full opacity-10" style={{ background: 'white' }} />
            </>
          )}
          {/* 霓虹风格的特殊装饰 */}
          {templateStyle?.id === 'neon' && (
            <>
              <div className="absolute top-4 left-4 w-2 h-2 rounded-full animate-pulse" style={{ background: '#00D4AA', boxShadow: '0 0 10px #00D4AA' }} />
              <div className="absolute top-8 right-8 w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: '#00C9FF', boxShadow: '0 0 8px #00C9FF', animationDelay: '0.5s' }} />
              <div className="absolute bottom-12 left-8 w-1 h-1 rounded-full animate-pulse" style={{ background: '#92FE9D', boxShadow: '0 0 6px #92FE9D', animationDelay: '1s' }} />
            </>
          )}
          {/* 糖果风格的特殊装饰 */}
          {templateStyle?.id === 'candy' && (
            <>
              <div className="absolute top-3 right-12 text-2xl opacity-30">🍬</div>
              <div className="absolute bottom-4 left-10 text-xl opacity-20">✨</div>
            </>
          )}
          {/* 深色科技风格的特殊装饰 */}
          {templateStyle?.id === 'darktech' && (
            <>
              <div className="absolute inset-0 opacity-10" style={{
                backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
              }} />
            </>
          )}
          <div className="flex flex-col items-center gap-2">
            <h1 className="text-xl font-bold drop-shadow-md relative z-[1] leading-tight">{reportData.title}</h1>
            {reportData.department && (
              <p className="text-[15px] opacity-90 relative z-[1] font-medium">{reportData.department}</p>
            )}
            {reportData.period && (
              <p className="text-[13px] opacity-90 relative z-[1] font-medium">
                {reportData.period}
              </p>
            )}
          </div>
        </div>
        {/* Content */}
        <div className="px-3 py-4 space-y-1" style={{ backgroundColor: getContentBgColor(), width: '375px', boxSizing: 'border-box' }}>
          {reportData.sections.map((s, i) => renderSection(s, i, 0))}
        </div>
      </div>
    </div>
  );
};

export default PhonePreview;
