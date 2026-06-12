import { Plus, Sparkles, Palette, Layers } from 'lucide-react';
import { ColorScheme, COLOR_SCHEMES, CustomTemplate, COLORFUL_TEMPLATES, UNIFORM_TEMPLATES, TemplateStyle } from '@/lib/report-types';
import { useState } from 'react';
import CreateTemplateModal from './CreateTemplateModal';

interface TemplateCenterProps {
  onSelectTemplate: (scheme: ColorScheme, bannerImage?: string | null, templateStyle?: TemplateStyle) => void;
  customTemplates: CustomTemplate[];
  onCreateTemplate: (name: string, schemeId: string, bannerImage: string | null) => void;
  onDeleteTemplate: (id: string) => void;
}

const cardClass =
  'overflow-hidden rounded-2xl border bg-card transition-all duration-300 hover:-translate-y-1 hover:shadow-lg';

const TemplateCenter = ({ onSelectTemplate, customTemplates, onCreateTemplate, onDeleteTemplate }: TemplateCenterProps) => {
  const [showModal, setShowModal] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  return (
    <div className="mx-auto flex h-[calc(100vh-72px)] max-w-7xl flex-col overflow-hidden px-4 py-5 animate-fade-in">
      <div className="tool-surface mb-4 flex shrink-0 items-center justify-between bg-[linear-gradient(180deg,rgba(255,255,255,1),rgba(247,250,252,0.98))] px-5 py-4 dark:bg-slate-900">
        <div>
          <div className="tool-section-title">模板中心</div>
          <p className="mt-1 text-sm text-muted-foreground">保留原有模板能力，用更统一的汇报风格组织视觉样式。</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium text-white shadow-sm transition"
          style={{ background: 'var(--gradient-purple)' }}
        >
          <Plus className="w-4 h-4" />
          创建新模板
        </button>
      </div>

      <div className="flex-1 space-y-5 overflow-y-auto pr-2">
        <section className="tool-surface p-4">
          <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-foreground">
            <Palette className="w-4 h-4 text-pink-500" />
            板块不同色
            <span className="ml-2 text-xs font-normal text-muted-foreground">({COLORFUL_TEMPLATES.length}个)</span>
            <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] text-muted-foreground">每个板块独立配色</span>
          </h3>
          <div className="grid grid-cols-3 gap-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7">
            {COLORFUL_TEMPLATES.map((style) => (
              <div
                key={style.id}
                onClick={() => {
                  setSelectedId(style.id);
                  onSelectTemplate(
                    {
                      id: style.id,
                      name: style.name,
                      colors: style.colors,
                      bannerGradient: style.bannerGradient,
                    },
                    null,
                    style,
                  );
                }}
                className={`${cardClass} ${selectedId === style.id ? 'border-primary shadow-md ring-2 ring-primary/10' : 'border-border shadow-sm'}`}
              >
                <div className="relative flex h-16 flex-col justify-between overflow-hidden p-2" style={{ background: style.bannerGradient }}>
                  {style.usePatterns && (
                    <>
                      <div className="absolute -right-4 -top-4 h-16 w-16 rounded-full bg-white opacity-20" />
                      <div className="absolute -bottom-2 -left-2 h-10 w-10 rounded-full bg-white opacity-15" />
                    </>
                  )}
                  <div className="relative z-10 flex justify-end">
                    {selectedId === style.id && (
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/30 text-xs text-white shadow-sm">✓</span>
                    )}
                  </div>
                  <h3 className="relative z-10 text-base font-bold text-white drop-shadow">{style.name}</h3>
                </div>
                <div className="p-2">
                  <p className="mb-1 line-clamp-1 text-xs text-muted-foreground">{style.description}</p>
                  <div className="flex items-center gap-1">
                    {style.colors.map((color, index) => (
                      <div key={index} className="h-3.5 w-3.5 rounded-full border border-white shadow-sm" style={{ background: color }} />
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="tool-surface p-4">
          <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-foreground">
            <Layers className="w-4 h-4 text-blue-500" />
            板块同色
            <span className="ml-2 text-xs font-normal text-muted-foreground">({UNIFORM_TEMPLATES.length}个)</span>
            <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] text-muted-foreground">统一色系整体协调</span>
          </h3>
          <div className="grid grid-cols-3 gap-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7">
            {UNIFORM_TEMPLATES.map((style) => (
              <div
                key={style.id}
                onClick={() => {
                  setSelectedId(style.id);
                  onSelectTemplate(
                    {
                      id: style.id,
                      name: style.name,
                      colors: style.colors,
                      bannerGradient: style.bannerGradient,
                    },
                    null,
                    style,
                  );
                }}
                className={`${cardClass} ${selectedId === style.id ? 'border-primary shadow-md ring-2 ring-primary/10' : 'border-border shadow-sm'}`}
              >
                <div className="relative flex h-16 flex-col justify-between overflow-hidden p-2" style={{ background: style.bannerGradient }}>
                  {style.usePatterns && (
                    <>
                      <div className="absolute -right-4 -top-4 h-16 w-16 rounded-full bg-white opacity-20" />
                      <div className="absolute -bottom-2 -left-2 h-10 w-10 rounded-full bg-white opacity-15" />
                    </>
                  )}
                  <div className="relative z-10 flex justify-end">
                    {selectedId === style.id && (
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/30 text-xs text-white shadow-sm">✓</span>
                    )}
                  </div>
                  <h3 className="relative z-10 text-base font-bold text-white drop-shadow">{style.name}</h3>
                </div>
                <div className="p-2">
                  <p className="mb-1 line-clamp-1 text-xs text-muted-foreground">{style.description}</p>
                  <div className="flex items-center gap-1">
                    {style.colors.map((color, index) => (
                      <div key={index} className="h-3.5 w-3.5 rounded-full border border-white shadow-sm" style={{ background: color }} />
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="tool-surface p-4">
          <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-foreground">
            <Sparkles className="w-4 h-4 text-primary" />
            预制模板
            <span className="ml-2 text-xs font-normal text-muted-foreground">({COLOR_SCHEMES.length}个)</span>
          </h3>
          <div className="grid grid-cols-3 gap-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7">
            {COLOR_SCHEMES.map((scheme) => (
              <div
                key={scheme.id}
                onClick={() => {
                  setSelectedId(scheme.id);
                  onSelectTemplate(scheme);
                }}
                className={`${cardClass} ${selectedId === scheme.id ? 'border-primary shadow-md ring-2 ring-primary/10' : 'border-border shadow-sm'}`}
              >
                <div className="flex h-14 flex-col justify-between p-2" style={{ background: scheme.bannerGradient }}>
                  <div className="flex justify-end">
                    {selectedId === scheme.id && (
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/30 text-xs text-white shadow-sm">✓</span>
                    )}
                  </div>
                  <h3 className="text-sm font-bold text-white drop-shadow">{scheme.name}</h3>
                </div>
                <div className="p-2">
                  <div className="mb-1 flex items-center gap-1">
                    {scheme.colors.map((color, index) => (
                      <div key={index} className="h-3.5 w-3.5 rounded-full border border-border/30" style={{ background: color }} />
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground">四级板块配色</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="tool-surface p-4">
          <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-foreground">
            <Plus className="w-4 h-4 text-accent" />
            我的模板
            <span className="ml-2 text-xs font-normal text-muted-foreground">({customTemplates.length}个)</span>
          </h3>
          <div className="grid grid-cols-3 gap-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7">
            {customTemplates.map((template) => (
              <div
                key={template.id}
                onClick={() => {
                  setSelectedId(template.id);
                  onSelectTemplate(template.scheme, template.bannerImage);
                }}
                className={`${cardClass} ${selectedId === template.id ? 'border-primary shadow-md ring-2 ring-primary/10' : 'border-border shadow-sm'}`}
              >
                <div
                  className="flex h-14 flex-col justify-between p-2"
                  style={{
                    background: template.bannerImage ? `url(${template.bannerImage}) center/cover` : template.scheme.bannerGradient,
                  }}
                >
                  <div className="flex justify-end">
                    <button
                      onClick={(event) => {
                        event.stopPropagation();
                        onDeleteTemplate(template.id);
                      }}
                      className="flex h-5 w-5 items-center justify-center rounded-full bg-white/20 text-[11px] text-white/90 transition hover:bg-white/30 hover:text-white"
                    >
                      ✕
                    </button>
                  </div>
                  <h3 className="text-sm font-bold text-white drop-shadow">{template.name}</h3>
                </div>
                <div className="p-2">
                  <div className="mb-1 flex items-center gap-1">
                    {template.scheme.colors.map((color, index) => (
                      <div key={index} className="h-3.5 w-3.5 rounded-full border border-border/30" style={{ background: color }} />
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground">{new Date(template.createdAt).toLocaleDateString()}</p>
                </div>
              </div>
            ))}

            <div
              onClick={() => setShowModal(true)}
              className="flex min-h-[100px] cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-primary/35 bg-[rgba(245,249,255,0.82)] p-4 transition-all hover:border-primary hover:bg-secondary dark:bg-slate-900/70 dark:hover:bg-slate-800"
            >
              <div className="mb-1 flex h-8 w-8 items-center justify-center rounded-full bg-border">
                <Plus className="w-4 h-4 text-muted-foreground" />
              </div>
              <h3 className="text-[10px] font-medium text-muted-foreground">创建模板</h3>
            </div>
          </div>
        </section>

        {showModal && (
          <CreateTemplateModal
            onClose={() => setShowModal(false)}
            onCreate={onCreateTemplate}
          />
        )}
      </div>
    </div>
  );
};

export default TemplateCenter;
