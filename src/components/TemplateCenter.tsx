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

const TemplateCenter = ({ onSelectTemplate, customTemplates, onCreateTemplate, onDeleteTemplate }: TemplateCenterProps) => {
  const [showModal, setShowModal] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  return (
    <div className="max-w-7xl mx-auto px-4 py-4 animate-fade-in h-[calc(100vh-80px)] overflow-hidden flex flex-col">
      <div className="flex justify-between items-center mb-4 shrink-0">
        <div>
          <h2 className="text-xl font-bold text-foreground">模板中心</h2>
          <p className="text-muted-foreground text-sm">选择或创建适合您部门的周报模板</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="bg-primary text-primary-foreground px-4 py-2 rounded-lg hover:opacity-90 transition flex items-center gap-2 shadow-soft font-medium text-sm"
        >
          <Plus className="w-4 h-4" />
          创建新模板
        </button>
      </div>

      {/* 内容区域 - 可滚动 */}
      <div className="flex-1 overflow-y-auto pr-2">
      {/* 板块不同色模板 */}
      <div className="mb-6">
        <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
          <Palette className="w-4 h-4 text-pink-500" />
          <span className="w-1 h-4 bg-gradient-to-b from-pink-400 to-purple-500 rounded-full" />
          板块不同色
          <span className="text-xs text-muted-foreground font-normal ml-2">({COLORFUL_TEMPLATES.length}个)</span>
          <span className="text-[10px] text-muted-foreground bg-muted px-2 py-0.5 rounded-full">每个板块独立配色</span>
        </h3>
        <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 gap-3">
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
                    bannerGradient: style.bannerGradient 
                  }, 
                  null, 
                  style 
              ); 
              }}
              className={`bg-card rounded-xl overflow-hidden cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-elevated border-2 ${
                selectedId === style.id ? 'border-primary shadow-card' : 'border-transparent shadow-soft'
              }`}
            >
              <div
                className="h-16 p-2 flex flex-col justify-between relative overflow-hidden"
                style={{ background: style.bannerGradient }}
              >
                {/* 装饰图案 */}
                {style.usePatterns && (
                  <>
                    <div className="absolute -right-4 -top-4 w-16 h-16 rounded-full opacity-20" style={{ background: 'white' }} />
                    <div className="absolute -left-2 -bottom-2 w-10 h-10 rounded-full opacity-15" style={{ background: 'white' }} />
                  </>
                )}
                <div className="flex justify-end items-start relative z-10">
                  {selectedId === style.id && (
                    <span className="text-white text-xs bg-white/30 rounded-full w-5 h-5 flex items-center justify-center shadow-sm">✓</span>
                  )}
                </div>
                <h3 className="text-white font-bold text-base drop-shadow relative z-10">{style.name}</h3>
              </div>
              <div className="p-2">
                <p className="text-xs text-muted-foreground mb-1 line-clamp-1">{style.description}</p>
                <div className="flex items-center gap-1">
                  {style.colors.map((c, i) => (
                    <div
                      key={i}
                      className="w-3.5 h-3.5 rounded-full border border-white shadow-sm"
                      style={{ background: c }}
                    />
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 板块同色模板 */}
      <div className="mb-6">
        <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
          <Layers className="w-4 h-4 text-blue-500" />
          <span className="w-1 h-4 bg-gradient-to-b from-blue-400 to-indigo-500 rounded-full" />
          板块同色
          <span className="text-xs text-muted-foreground font-normal ml-2">({UNIFORM_TEMPLATES.length}个)</span>
          <span className="text-[10px] text-muted-foreground bg-muted px-2 py-0.5 rounded-full">统一色系整体协调</span>
        </h3>
        <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 gap-3">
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
                    bannerGradient: style.bannerGradient 
                  }, 
                  null, 
                  style 
              ); 
              }}
              className={`bg-card rounded-xl overflow-hidden cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-elevated border-2 ${
                selectedId === style.id ? 'border-primary shadow-card' : 'border-transparent shadow-soft'
              }`}
            >
              <div
                className="h-16 p-2 flex flex-col justify-between relative overflow-hidden"
                style={{ background: style.bannerGradient }}
              >
                {/* 装饰图案 */}
                {style.usePatterns && (
                  <>
                    <div className="absolute -right-4 -top-4 w-16 h-16 rounded-full opacity-20" style={{ background: 'white' }} />
                    <div className="absolute -left-2 -bottom-2 w-10 h-10 rounded-full opacity-15" style={{ background: 'white' }} />
                  </>
                )}
                <div className="flex justify-end items-start relative z-10">
                  {selectedId === style.id && (
                    <span className="text-white text-xs bg-white/30 rounded-full w-5 h-5 flex items-center justify-center shadow-sm">✓</span>
                  )}
                </div>
                <h3 className="text-white font-bold text-base drop-shadow relative z-10">{style.name}</h3>
              </div>
              <div className="p-2">
                <p className="text-xs text-muted-foreground mb-1 line-clamp-1">{style.description}</p>
                <div className="flex items-center gap-1">
                  {style.colors.map((c, i) => (
                    <div
                      key={i}
                      className="w-3.5 h-3.5 rounded-full border border-white shadow-sm"
                      style={{ background: c }}
                    />
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mb-6">
        <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
          <span className="w-1 h-4 bg-primary rounded-full" />
          预制模板
          <span className="text-xs text-muted-foreground font-normal ml-2">({COLOR_SCHEMES.length}个)</span>
        </h3>
        <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 gap-3">
          {COLOR_SCHEMES.map((scheme) => (
            <div
              key={scheme.id}
              onClick={() => { setSelectedId(scheme.id); onSelectTemplate(scheme); }}
              className={`bg-card rounded-xl overflow-hidden cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-elevated border-2 ${
                selectedId === scheme.id ? 'border-primary shadow-card' : 'border-transparent shadow-soft'
              }`}
            >
              <div
                className="h-14 p-2 flex flex-col justify-between"
                style={{ background: scheme.bannerGradient }}
              >
                <div className="flex justify-end items-start">
                  {selectedId === scheme.id && (
                    <span className="text-white text-xs bg-white/30 rounded-full w-5 h-5 flex items-center justify-center shadow-sm">✓</span>
                  )}
                </div>
                <h3 className="text-white font-bold text-sm drop-shadow">{scheme.name}</h3>
              </div>
              <div className="p-2">
                <div className="flex items-center gap-1 mb-1">
                  {scheme.colors.map((c, i) => (
                    <div key={i} className="w-3.5 h-3.5 rounded-full border border-border/30" style={{ background: c }} />
                  ))}
                </div>
                <p className="text-xs text-muted-foreground">四级板块配色</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mb-4">
        <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
          <span className="w-1 h-4 bg-accent rounded-full" />
          我的模板
          <span className="text-xs text-muted-foreground font-normal ml-2">({customTemplates.length}个)</span>
        </h3>
        <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 gap-3">
          {customTemplates.map((t) => (
            <div
              key={t.id}
              onClick={() => { setSelectedId(t.id); onSelectTemplate(t.scheme, t.bannerImage); }}
              className={`bg-card rounded-xl overflow-hidden cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-elevated relative border-2 ${
                selectedId === t.id ? 'border-primary shadow-card' : 'border-transparent shadow-soft'
              }`}
            >
              <div
                className="h-14 p-2 flex flex-col justify-between"
                style={{
                  background: t.bannerImage ? `url(${t.bannerImage}) center/cover` : t.scheme.bannerGradient,
                }}
              >
                <div className="flex justify-end items-start">
                  <button
                    onClick={(e) => { e.stopPropagation(); onDeleteTemplate(t.id); }}
                    className="text-white/90 hover:text-white text-[11px] bg-white/20 rounded-full w-5 h-5 flex items-center justify-center"
                  >
                    ✕
                  </button>
                </div>
                <h3 className="text-white font-bold text-sm drop-shadow">{t.name}</h3>
              </div>
              <div className="p-2">
                <div className="flex items-center gap-1 mb-1">
                  {t.scheme.colors.map((c, i) => (
                    <div key={i} className="w-3.5 h-3.5 rounded-full border border-border/30" style={{ background: c }} />
                  ))}
                </div>
                <p className="text-xs text-muted-foreground">{new Date(t.createdAt).toLocaleDateString()}</p>
              </div>
            </div>
          ))}
          <div
            onClick={() => setShowModal(true)}
            className="bg-muted rounded-xl border-2 border-dashed border-border flex flex-col items-center justify-center p-4 cursor-pointer hover:border-primary hover:bg-secondary transition-all min-h-[100px]"
          >
            <div className="w-8 h-8 bg-border rounded-full flex items-center justify-center mb-1">
              <Plus className="w-4 h-4 text-muted-foreground" />
            </div>
            <h3 className="text-muted-foreground font-medium text-[10px]">创建模板</h3>
          </div>
        </div>
      </div>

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
