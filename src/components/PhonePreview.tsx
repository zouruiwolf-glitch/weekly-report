import { Section, ColorScheme, getLevelPrefix, getProgressColor, TemplateStyle } from '@/lib/report-types';
import { ReportData } from '@/lib/report-types';

interface PhonePreviewProps {
  reportData: ReportData;
  scheme: ColorScheme;
  bannerImage: string | null;
  templateStyle?: TemplateStyle | null;
}

const withAlpha = (hex: string, alpha: string) => `${hex}${alpha}`;

const renderParagraphs = (
  content: string,
  className: string,
  color: string,
) => {
  const paragraphs = content
    .split(/\n+/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  if (paragraphs.length === 0) {
    return null;
  }

  return paragraphs.map((paragraph, index) => (
    <p
      key={`${paragraph}-${index}`}
      className={`preview-body-paragraph whitespace-pre-wrap ${className}`}
      style={{ color }}
    >
      {paragraph}
    </p>
  ));
};

const getContentBackground = (templateStyle?: TemplateStyle | null) => {
  if (templateStyle?.id === 'darktech' || templateStyle?.id === 'tech-dark' || templateStyle?.id === 'neon') {
    return '#111827';
  }
  if (templateStyle?.id === 'morandi') {
    return '#f8f8f5';
  }
  return '#f3f5f8';
};

const getPaperBackground = (templateStyle?: TemplateStyle | null) => {
  if (templateStyle?.id === 'darktech' || templateStyle?.id === 'tech-dark' || templateStyle?.id === 'neon') {
    return '#0f172a';
  }
  return '#ffffff';
};

const getTextColor = (templateStyle?: TemplateStyle | null) => {
  if (templateStyle?.id === 'darktech' || templateStyle?.id === 'tech-dark' || templateStyle?.id === 'neon') {
    return '#e2e8f0';
  }
  return '#334155';
};

const getMutedTextColor = (templateStyle?: TemplateStyle | null) => {
  if (templateStyle?.id === 'darktech' || templateStyle?.id === 'tech-dark' || templateStyle?.id === 'neon') {
    return '#94a3b8';
  }
  return '#64748b';
};

const getBannerBackground = (scheme: ColorScheme, bannerImage: string | null) => {
  if (bannerImage) {
    return { background: `url(${bannerImage}) center/cover` };
  }
  return { background: scheme.bannerGradient || 'linear-gradient(135deg, #163d7a 0%, #2563eb 100%)' };
};

const PhonePreview = ({ reportData, scheme, bannerImage, templateStyle }: PhonePreviewProps): JSX.Element => {
  const bodyBackground = getContentBackground(templateStyle);
  const paperBackground = getPaperBackground(templateStyle);
  const textColor = getTextColor(templateStyle);
  const mutedTextColor = getMutedTextColor(templateStyle);

  const renderSection = (section: Section, index: number, depth: number): JSX.Element => {
    const accent = section.customColor || scheme.colors[Math.min(depth, scheme.colors.length - 1)] || scheme.colors[0];
    const prefix = section.showPrefix !== false ? getLevelPrefix(depth, index) : '';
    const progressColor = getProgressColor(section.progress);
    const title = section.title;

    if (depth === 0) {
      return (
        <section key={section.id} data-section-id={section.id} className="mb-4">
          <div className="preview-section-heading mb-2 border-b pb-2" style={{ borderColor: withAlpha(accent, '33') }}>
            <div className="preview-section-heading-main">
              <span className="preview-section-heading-bar" style={{ background: accent }} />
              <h2 className="preview-section-heading-text" style={{ color: accent }}>
                {prefix && <span className="preview-section-prefix">{prefix}</span>}
                <span className="preview-section-label">{title}</span>
              </h2>
            </div>
            {section.hasProgress && (
              <span
                className="preview-progress-chip rounded-full px-2 py-0.5 text-[11px] font-bold"
                style={{ background: withAlpha(progressColor, '18'), color: progressColor }}
              >
                整体进度：{section.progress}%
              </span>
            )}
          </div>
          {section.content && renderParagraphs(section.content, 'mb-2 pl-3 text-[13px] leading-[1.85]', textColor)}
          {section.children?.map((child, childIndex) => renderSection(child, childIndex, 1))}
        </section>
      );
    }

    if (depth === 1) {
      return (
        <div
          key={section.id}
          data-section-id={section.id}
          className="mb-3 overflow-hidden rounded-[14px] border"
          style={{ background: withAlpha(accent, '10'), borderColor: withAlpha(accent, '33') }}
        >
          <div className="preview-level-two-heading px-3 py-2.5" style={{ background: withAlpha(accent, '18') }}>
            <h3 className="preview-level-two-title text-[14px] font-semibold leading-tight" style={{ color: accent }}>
              {title}
            </h3>
            {section.hasProgress && (
              <span className="preview-level-two-progress text-[11px] font-bold" style={{ color: progressColor }}>
                {section.progress}%
              </span>
            )}
          </div>
          <div className="px-3 py-2.5">
            {section.content && renderParagraphs(section.content, 'mb-2 text-[13px] leading-[1.8]', textColor)}
            {section.children?.map((child, childIndex) => renderSection(child, childIndex, 2))}
          </div>
        </div>
      );
    }

    if (depth === 2) {
      return (
        <article
          key={section.id}
          data-section-id={section.id}
          className="mb-2 rounded-[12px] border px-3 py-2.5"
          style={{ background: '#fffdf5', borderColor: withAlpha(accent, '30') }}
        >
          <div className="preview-level-three-heading mb-1.5">
            <h4 className="preview-level-three-title text-[13px] font-semibold leading-tight" style={{ color: accent }}>
              {title}
            </h4>
            {section.hasProgress && (
              <span
                className="preview-progress-chip rounded-full px-2 py-0.5 text-[10px] font-bold"
                style={{ background: withAlpha(progressColor, '16'), color: progressColor }}
              >
                整体进度：{section.progress}%
              </span>
            )}
          </div>
          {section.content && renderParagraphs(section.content, 'text-[12.5px] leading-[1.75]', textColor)}
          {section.children?.map((child, childIndex) => renderSection(child, childIndex, 3))}
        </article>
      );
    }

    return (
      <div
        key={section.id}
        data-section-id={section.id}
        className="mb-1.5 rounded-[10px] border px-2.5 py-2"
        style={{ background: '#ffffff', borderColor: withAlpha(accent, '28') }}
      >
        <div className="preview-level-four-row">
          <span className="preview-level-four-dot" style={{ background: accent }} />
          <div className="preview-level-four-body">
            <div className="preview-level-four-heading">
              <span className="preview-level-four-title text-[12.5px] font-semibold leading-tight" style={{ color: accent }}>
                {title}
              </span>
              {section.hasProgress && (
                <span className="preview-level-four-progress text-[10px] font-bold" style={{ color: progressColor }}>
                  {section.progress}%
                </span>
              )}
            </div>
            {section.content && renderParagraphs(section.content, 'mt-1 text-[12px] leading-[1.7]', mutedTextColor)}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="phone-preview">
      <div className="phone-preview-inner" style={{ width: '375px', boxSizing: 'border-box', background: paperBackground }}>
        <div
          className="relative overflow-hidden px-6 py-5 text-center text-white"
          style={{
            ...getBannerBackground(scheme, bannerImage),
            width: '375px',
            boxSizing: 'border-box',
          }}
        >
          <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-white/10" />
          <div className="absolute -bottom-8 -left-4 h-20 w-20 rounded-full bg-white/10" />
          <div className="relative z-[1]">
            <h1 className="text-[22px] font-bold tracking-[0.14em] drop-shadow-sm">{reportData.title || '周报标题'}</h1>
            {reportData.department && (
              <p className="mt-2 text-[14px] font-medium text-white/92">{reportData.department}</p>
            )}
            {reportData.period && (
              <p className="mt-1 text-[13px] text-white/88">{reportData.period}</p>
            )}
          </div>
        </div>

        <div style={{ width: '375px', boxSizing: 'border-box', background: bodyBackground }} className="px-[14px] py-4">
          <div
            className="overflow-hidden rounded-[16px] border px-3.5 py-4"
            style={{
              background: paperBackground,
              borderColor: templateStyle?.id === 'darktech' || templateStyle?.id === 'tech-dark' || templateStyle?.id === 'neon' ? '#1f2937' : '#dbe3ec',
            }}
          >
            {reportData.sections.length > 0 ? (
              reportData.sections.map((section, index) => renderSection(section, index, 0))
            ) : (
              <div className="rounded-[14px] border border-dashed border-slate-300 px-4 py-8 text-center text-[13px]" style={{ color: mutedTextColor }}>
                暂无内容，请在左侧编辑区填写周报。
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PhonePreview;
