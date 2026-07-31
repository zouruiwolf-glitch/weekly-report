import { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import TemplateCenter from '@/components/TemplateCenter';
import DocumentImport from '@/components/DocumentImport';
import TOCSidebar from '@/components/TOCSidebar';
import SectionEditor from '@/components/SectionEditor';
import PhonePreview from '@/components/PhonePreview';
import HistoryArchive from '@/components/HistoryArchive';
import {
  ColorScheme,
  COLOR_SCHEMES,
  CustomTemplate,
  ReportData,
  DEFAULT_REPORT,
  Section,
  findSection,
  findParent,
  TemplateStyle,
  COLORFUL_TEMPLATES,
  UNIFORM_TEMPLATES,
} from '@/lib/report-types';
import { countWords, countSections, getTodayString } from '@/lib/report-utils';
import { useUndoRedo } from '@/hooks/useUndoRedo';
import { useReportHistory } from '@/hooks/useReportHistory';
import { useExport } from '@/hooks/useExport';
import { APP_VERSION } from '@/lib/app-meta';
import { Plus, Save, Image, FileText, RotateCcw, Hash, Undo, Redo } from 'lucide-react';
import { toast } from 'sonner';

// 获取默认模板（自然清新）
const DEFAULT_TEMPLATE = COLORFUL_TEMPLATES.find(t => t.id === 'nature') || COLORFUL_TEMPLATES[0];
const DEFAULT_SCHEME: ColorScheme = {
  id: DEFAULT_TEMPLATE.id,
  name: DEFAULT_TEMPLATE.name,
  colors: DEFAULT_TEMPLATE.colors,
  bannerGradient: DEFAULT_TEMPLATE.bannerGradient,
};

const Index = () => {
  const [activeTab, setActiveTab] = useState('import');
  const [reportData, setReportData] = useState<ReportData>({
    ...DEFAULT_REPORT,
    period: DEFAULT_REPORT.period || getTodayString()
  });
  const [currentScheme, setCurrentScheme] = useState<ColorScheme>(DEFAULT_SCHEME);
  const [bannerImage, setBannerImage] = useState<string | null>(null);
  const [customTemplates, setCustomTemplates] = useState<CustomTemplate[]>([]);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [currentTemplateStyle, setCurrentTemplateStyle] = useState<TemplateStyle | null>(DEFAULT_TEMPLATE);
  const [activeSectionId, setActiveSectionId] = useState<number | null>(null);

  // 使用自定义 hooks
  const { canUndo, canRedo, saveToHistory: saveToUndoHistory, undo, redo } = useUndoRedo(reportData);
  const { history, saveToHistory } = useReportHistory();
  const { exportPNG, exportPDF } = useExport();

  const editorRef = useRef<HTMLDivElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);

  const wordCount = useMemo(() => countWords(reportData.sections), [reportData.sections]);
  const sectionCount = useMemo(() => countSections(reportData.sections), [reportData.sections]);

  // 监听数据变化，标记为未保存并保存到撤销历史
  useEffect(() => {
    if (reportData.sections.length > 0 && reportData.title !== '') {
      setHasUnsavedChanges(true);
      saveToUndoHistory(reportData);
    }
  }, [reportData, saveToUndoHistory]);

  // 监听页面关闭前事件
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasUnsavedChanges) {
        e.preventDefault();
        e.returnValue = '您有未保存的更改，确定要离开吗？';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [hasUnsavedChanges]);

  // 处理撤销
  const handleUndo = useCallback(() => {
    const prevData = undo();
    if (prevData) {
      setReportData(prevData);
      toast.success('已撤销');
    }
  }, [undo]);

  // 处理重做
  const handleRedo = useCallback(() => {
    const nextData = redo();
    if (nextData) {
      setReportData(nextData);
      toast.success('已重做');
    }
  }, [redo]);

  // 键盘快捷键
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (activeTab !== 'editor') return;
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        handleUndo();
      }
      if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) {
        e.preventDefault();
        handleRedo();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeTab, handleUndo, handleRedo]);

  // 滚动同步
  useEffect(() => {
    if (activeTab !== 'editor') return;
    const editor = editorRef.current;
    const preview = previewRef.current;
    if (!editor || !preview) return;

    let isSyncing = false;
    const syncScroll = (source: HTMLElement, target: HTMLElement) => {
      if (isSyncing) return;
      isSyncing = true;
      const sourceMaxScroll = source.scrollHeight - source.clientHeight;
      const targetMaxScroll = target.scrollHeight - target.clientHeight;
      if (sourceMaxScroll > 0 && targetMaxScroll > 0) {
        target.scrollTop = (source.scrollTop / sourceMaxScroll) * targetMaxScroll;
      }
      setTimeout(() => { isSyncing = false; }, 50);
    };

    const handleEditorScroll = () => syncScroll(editor, preview);
    const handlePreviewScroll = () => syncScroll(preview, editor);

    editor.addEventListener('scroll', handleEditorScroll);
    preview.addEventListener('scroll', handlePreviewScroll);
    return () => {
      editor.removeEventListener('scroll', handleEditorScroll);
      preview.removeEventListener('scroll', handlePreviewScroll);
    };
  }, [activeTab, reportData.sections]);

  const handleSelectTemplate = useCallback((scheme: ColorScheme, img?: string | null, templateStyle?: TemplateStyle) => {
    setCurrentScheme(scheme);
    setBannerImage(img ?? null);
    setCurrentTemplateStyle(templateStyle ?? null);
    setReportData((prev) => {
      const clone = JSON.parse(JSON.stringify(prev)) as ReportData;
      const clearCustomColors = (sections: Section[]) => {
        sections.forEach((section) => {
          section.customColor = null;
          if (section.children?.length) clearCustomColors(section.children);
        });
      };
      clearCustomColors(clone.sections);
      return clone;
    });
    setActiveTab('editor');
  }, []);

  const handleCreateTemplate = useCallback((name: string, schemeId: string, img: string | null) => {
    const scheme = COLOR_SCHEMES.find((s) => s.id === schemeId) || COLOR_SCHEMES[0];
    setCustomTemplates((prev) => [...prev, {
      id: `custom-${Date.now()}`,
      name,
      scheme,
      bannerImage: img,
      createdAt: new Date().toISOString()
    }]);
  }, []);

  const handleDeleteTemplate = useCallback((id: string) => {
    setCustomTemplates((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const updateSection = useCallback((id: number, field: string, value: unknown) => {
    setReportData((prev) => {
      const clone = JSON.parse(JSON.stringify(prev)) as ReportData;
      const section = findSection(clone.sections, id);
      if (section) {
        (section as unknown as Record<string, unknown>)[field] = value;
      }
      return clone;
    });
  }, []);

  const updateSectionBatch = useCallback((id: number, updates: Record<string, unknown>) => {
    setReportData((prev) => {
      const clone = JSON.parse(JSON.stringify(prev)) as ReportData;
      const section = findSection(clone.sections, id);
      if (section) {
        Object.entries(updates).forEach(([field, value]) => {
          (section as unknown as Record<string, unknown>)[field] = value;
        });
      }
      return clone;
    });
  }, []);

  const addChild = useCallback((parentId: number) => {
    setReportData((prev) => {
      const clone = JSON.parse(JSON.stringify(prev)) as ReportData;
      const parent = findSection(clone.sections, parentId);
      if (parent && parent.level < 4) {
        if (!parent.children) parent.children = [];
        const newLevel = (parent.level + 1) as 1 | 2 | 3 | 4;
        const titles: Record<number, string> = { 2: '新栏目', 3: '新内容', 4: '新条目' };
        parent.children.push({
          id: Date.now(),
          title: titles[newLevel] || '新建',
          level: newLevel,
          content: '',
          hasProgress: newLevel >= 3,
          progress: 0,
          customColor: null,
          showPrefix: newLevel === 1,
          children: [],
        });
      }
      return clone;
    });
  }, []);

  const addSibling = useCallback((sectionId: number) => {
    setReportData((prev) => {
      const clone = JSON.parse(JSON.stringify(prev)) as ReportData;
      const section = findSection(clone.sections, sectionId);
      if (!section) return clone;
      const newItem: Section = {
        id: Date.now(),
        title: '新建',
        level: section.level,
        content: '',
        hasProgress: section.level >= 3,
        progress: 0,
        customColor: null,
        showPrefix: section.level === 1,
        children: [],
      };
      if (section.level === 1) {
        const idx = clone.sections.findIndex((s) => s.id === sectionId);
        clone.sections.splice(idx + 1, 0, newItem);
      } else {
        const parent = findParent(clone.sections, sectionId);
        if (parent) {
          const idx = parent.children.findIndex((c) => c.id === sectionId);
          parent.children.splice(idx + 1, 0, newItem);
        }
      }
      return clone;
    });
  }, []);

  const deleteSection = useCallback((id: number) => {
    if (!confirm('确定要删除此项吗？子项将一并删除。')) return;
    setReportData((prev) => {
      const clone = JSON.parse(JSON.stringify(prev)) as ReportData;
      const remove = (sections: Section[]): boolean => {
        const idx = sections.findIndex((s) => s.id === id);
        if (idx > -1) { sections.splice(idx, 1); return true; }
        for (const s of sections) {
          if (s.children && remove(s.children)) return true;
        }
        return false;
      };
      remove(clone.sections);
      return clone;
    });
  }, []);

  const demoteSection = useCallback((sectionId: number) => {
    setReportData((prev) => {
      const clone = JSON.parse(JSON.stringify(prev)) as ReportData;
      const findSectionAndParent = (sections: Section[], parent: Section | null, id: number) => {
        for (let i = 0; i < sections.length; i++) {
          if (sections[i].id === id) return { section: sections[i], siblings: sections, index: i };
          if (sections[i].children?.length) {
            const result = findSectionAndParent(sections[i].children!, sections[i], id);
            if (result) return result;
          }
        }
        return null;
      };
      const result = findSectionAndParent(clone.sections, null, sectionId);
      if (!result || result.index <= 0) return clone;
      const { section, siblings, index } = result;
      const prevSibling = siblings[index - 1];
      siblings.splice(index, 1);
      if (!prevSibling.children) prevSibling.children = [];
      section.level = (prevSibling.level + 1) as 1 | 2 | 3 | 4;
      prevSibling.children.push(section);
      return clone;
    });
  }, []);

  const promoteSection = useCallback((sectionId: number) => {
    setReportData((prev) => {
      const clone = JSON.parse(JSON.stringify(prev)) as ReportData;
      const findSectionAndParent = (sections: Section[], parent: Section | null, id: number) => {
        for (let i = 0; i < sections.length; i++) {
          if (sections[i].id === id) return { section: sections[i], parent, siblings: sections, index: i };
          if (sections[i].children?.length) {
            const result = findSectionAndParent(sections[i].children!, sections[i], id);
            if (result) return result;
          }
        }
        return null;
      };
      const result = findSectionAndParent(clone.sections, null, sectionId);
      if (!result?.parent) return clone;
      const { section, parent, siblings, index } = result;
      siblings.splice(index, 1);
      const findParentLocation = (sections: Section[], targetParent: Section): { siblings: Section[], index: number } | null => {
        for (let i = 0; i < sections.length; i++) {
          if (sections[i] === targetParent) return { siblings: sections, index: i };
          if (sections[i].children?.length) {
            const found = findParentLocation(sections[i].children!, targetParent);
            if (found) return found;
          }
        }
        return null;
      };
      const parentLocation = findParentLocation(clone.sections, parent);
      if (!parentLocation) return clone;
      section.level = parent.level as 1 | 2 | 3 | 4;
      parentLocation.siblings.splice(parentLocation.index + 1, 0, section);
      return clone;
    });
  }, []);

  const addRootSection = useCallback(() => {
    setReportData((prev) => ({
      ...prev,
      sections: [...prev.sections, {
        id: Date.now(),
        title: '新板块',
        level: 1 as const,
        content: '',
        hasProgress: false,
        progress: 0,
        customColor: null,
        showPrefix: true,
        children: []
      }],
    }));
  }, []);

  const handleReset = useCallback(() => {
    if (!confirm('确定要重置为默认内容吗？')) return;
    setReportData({ ...DEFAULT_REPORT, period: DEFAULT_REPORT.period || getTodayString() });
    toast.success('已重置');
  }, []);

  const handleScrollTo = useCallback((id: number) => {
    setActiveSectionId(id);
    const scrollToElement = (container: HTMLElement | null, selector: string) => {
      if (!container) return;
      const el = container.querySelector(selector) as HTMLElement;
      if (el) {
        const containerRect = container.getBoundingClientRect();
        const elementRect = el.getBoundingClientRect();
        const relativeTop = elementRect.top - containerRect.top + container.scrollTop;
        container.scrollTo({ top: Math.max(0, relativeTop - 100), behavior: 'smooth' });
      }
    };
    scrollToElement(editorRef.current, `[data-section-id="${id}"]`);
    scrollToElement(previewRef.current, `[data-section-id="${id}"]`);
  }, []);

  const handleSaveDraft = useCallback(() => {
    saveToHistory(reportData, currentScheme, bannerImage);
    setHasUnsavedChanges(false);
    toast.success('已保存到历史任务库');
  }, [reportData, currentScheme, bannerImage, saveToHistory]);

  const handleLoadFromHistory = useCallback((data: ReportData, scheme: ColorScheme, img: string | null) => {
    setReportData(data);
    setCurrentScheme(scheme);
    setBannerImage(img);
    setActiveTab('editor');
  }, []);

  const toggleAllShowPrefix = useCallback((show: boolean) => {
    setReportData((prev) => {
      const clone = JSON.parse(JSON.stringify(prev)) as ReportData;
      const updateAll = (sections: Section[]) => {
        sections.forEach((section) => {
          section.showPrefix = show;
          if (section.children?.length) updateAll(section.children);
        });
      };
      updateAll(clone.sections);
      return clone;
    });
    toast.success(show ? '已开启所有序号' : '已关闭所有序号');
  }, []);

  const handleExportPNG = useCallback(async () => {
    const element = previewRef.current?.querySelector('.phone-preview-inner') as HTMLElement;
    if (!element) return;
    toast.success('正在生成 PNG...');
    const result = await exportPNG(element, { reportData, scheme: currentScheme, bannerImage });
    if (result.success) {
      toast.success(result.filePath ? `PNG 已保存到：${result.filePath}` : 'PNG 下载已触发，请查看浏览器下载记录');
      saveToHistory(reportData, currentScheme, bannerImage);
    } else {
      toast.error('导出失败');
    }
  }, [reportData, currentScheme, bannerImage, exportPNG, saveToHistory]);

  const handleExportPDF = useCallback(async () => {
    const element = previewRef.current?.querySelector('.phone-preview-inner') as HTMLElement;
    if (!element) return;
    toast.success('正在生成 PDF...');
    const result = await exportPDF(element, { reportData, scheme: currentScheme, bannerImage });
    if (result.success) {
      toast.success(result.filePath ? `PDF 已保存到：${result.filePath}` : 'PDF 下载已触发，请查看浏览器下载记录');
      saveToHistory(reportData, currentScheme, bannerImage);
    } else {
      toast.error('导出失败');
    }
  }, [reportData, currentScheme, bannerImage, exportPDF, saveToHistory]);

  return (
    <div className="min-h-screen bg-background">
      <Navbar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        wordCount={wordCount}
        sectionCount={sectionCount}
      />

      {activeTab === 'template' && (
        <TemplateCenter
          onSelectTemplate={handleSelectTemplate}
          customTemplates={customTemplates}
          onCreateTemplate={handleCreateTemplate}
          onDeleteTemplate={handleDeleteTemplate}
        />
      )}

      {activeTab === 'import' && (
        <DocumentImport
          onImportComplete={(sections, title, dateRange) => {
            setReportData(prev => ({
              ...prev,
              sections,
              ...(title && { title }),
              ...(dateRange && { period: dateRange }),
              department: ''
            }));
            setActiveTab('editor');
            toast.success('文档导入成功');
          }}
        />
      )}

      {activeTab === 'editor' && (
        <div className="flex h-[calc(100vh-58px)] overflow-hidden bg-[hsl(var(--surface-cool))]">
          <TOCSidebar
            sections={reportData.sections}
            onScrollTo={handleScrollTo}
            activeSectionId={activeSectionId}
            onReorder={(newSections) => setReportData(prev => ({ ...prev, sections: newSections }))}
          />

          <div className="flex-1 flex flex-col min-w-0 overflow-hidden bg-[rgba(239,244,249,0.88)] dark:bg-[rgba(15,23,42,0.72)]">
            <div className="border-b border-border/80 bg-white/90 dark:bg-[rgba(15,23,42,0.92)] px-4 py-3 flex items-center justify-between flex-shrink-0 backdrop-blur-sm">
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium text-slate-600 dark:text-slate-300">模板风格:</span>
                <TemplateSelector
                  currentScheme={currentScheme}
                  currentTemplateStyle={currentTemplateStyle}
                  onChange={(scheme, style) => {
                    setCurrentScheme(scheme);
                    setCurrentTemplateStyle(style);
                    setBannerImage(null);
                    setReportData((prev) => {
                      const clone = JSON.parse(JSON.stringify(prev)) as ReportData;
                      const clearCustomColors = (sections: Section[]) => {
                        sections.forEach((section) => {
                          section.customColor = null;
                          if (section.children?.length) clearCustomColors(section.children);
                        });
                      };
                      clearCustomColors(clone.sections);
                      return clone;
                    });
                  }}
                />
              </div>
              <EditorToolbar
                canUndo={canUndo}
                canRedo={canRedo}
                onUndo={handleUndo}
                onRedo={handleRedo}
                onTogglePrefix={toggleAllShowPrefix}
                onReset={handleReset}
                onSave={handleSaveDraft}
              />
            </div>

            <div ref={editorRef} className="flex-1 overflow-y-auto editor-scroll p-5 md:p-6 bg-[rgba(241,245,249,0.9)] dark:bg-[rgba(2,6,23,0.55)]">
              <div className="max-w-3xl mx-auto space-y-4">
                <ReportHeader
                  reportData={reportData}
                  onChange={setReportData}
                />

                {reportData.sections.map((section, idx) => (
                  <SectionEditor
                    key={section.id}
                    section={section}
                    index={idx}
                    depth={0}
                    scheme={currentScheme}
                    onUpdate={updateSection}
                    onUpdateBatch={updateSectionBatch}
                    onAddChild={addChild}
                    onAddSibling={addSibling}
                    onDelete={deleteSection}
                    onDemote={demoteSection}
                    onPromote={promoteSection}
                  />
                ))}

                <button
                  onClick={addRootSection}
                  className="w-full py-4 border border-dashed border-primary/35 rounded-2xl bg-white/75 dark:bg-slate-900/70 text-slate-600 dark:text-slate-300 hover:border-primary hover:text-primary hover:bg-white dark:hover:bg-slate-900 transition flex items-center justify-center gap-2 shadow-sm"
                >
                  <Plus className="w-4 h-4" />添加一级板块
                </button>
              </div>
            </div>
          </div>

          <PreviewPanel
            previewRef={previewRef}
            reportData={reportData}
            scheme={currentScheme}
            bannerImage={bannerImage}
            templateStyle={currentTemplateStyle}
            onExportPNG={handleExportPNG}
            onExportPDF={handleExportPDF}
          />
        </div>
      )}

      {activeTab === 'history' && (
        <HistoryArchive onLoadReport={handleLoadFromHistory} />
      )}

      <Footer />
    </div>
  );
};

// 子组件提取
function TemplateSelector({
  currentScheme,
  currentTemplateStyle,
  onChange
}: {
  currentScheme: ColorScheme;
  currentTemplateStyle: TemplateStyle | null;
  onChange: (scheme: ColorScheme, style: TemplateStyle | null) => void;
}) {
  return (
    <select
      value={currentTemplateStyle?.id || currentScheme.id}
      onChange={(e) => {
        const value = e.target.value;
        const templateStyle = COLORFUL_TEMPLATES.find((t) => t.id === value)
          || UNIFORM_TEMPLATES.find((t) => t.id === value)
          || null;
        if (templateStyle) {
          onChange({
            id: templateStyle.id,
            name: templateStyle.name,
            colors: templateStyle.colors,
            bannerGradient: templateStyle.bannerGradient,
          }, templateStyle);
        } else {
          const scheme = COLOR_SCHEMES.find((s) => s.id === value);
          if (scheme) onChange(scheme, null);
        }
      }}
      className="min-w-[180px] rounded-xl border border-border bg-white dark:bg-slate-950 px-3 py-2 text-sm text-foreground shadow-sm focus:ring-2 focus:ring-primary/20"
    >
      <optgroup label="板块不同色">
        {COLORFUL_TEMPLATES.map((t) => (
          <option key={t.id} value={t.id}>{t.name}</option>
        ))}
      </optgroup>
      <optgroup label="板块同色">
        {UNIFORM_TEMPLATES.map((t) => (
          <option key={t.id} value={t.id}>{t.name}</option>
        ))}
      </optgroup>
      <optgroup label="预制模板">
        {COLOR_SCHEMES.map((s) => (
          <option key={s.id} value={s.id}>{s.name}</option>
        ))}
      </optgroup>
    </select>
  );
}

function EditorToolbar({
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onTogglePrefix,
  onReset,
  onSave
}: {
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onTogglePrefix: (show: boolean) => void;
  onReset: () => void;
  onSave: () => void;
}) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center gap-1 rounded-xl border border-border bg-white/80 dark:bg-slate-950/80 p-1 shadow-sm">
        <button
          onClick={onUndo}
          disabled={!canUndo}
          className="px-2.5 py-1.5 text-xs bg-slate-50 dark:bg-slate-900 text-foreground rounded-lg hover:bg-secondary transition flex items-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed"
          title="撤销 (Ctrl+Z)"
        >
          <Undo className="w-3 h-3" />撤销
        </button>
        <button
          onClick={onRedo}
          disabled={!canRedo}
          className="px-2.5 py-1.5 text-xs bg-slate-50 dark:bg-slate-900 text-foreground rounded-lg hover:bg-secondary transition flex items-center gap-1 disabled:opacity-50 disabled:cursor-not-allowed"
          title="重做 (Ctrl+Y)"
        >
          <Redo className="w-3 h-3" />重做
        </button>
      </div>
      <div className="flex items-center gap-1 rounded-xl border border-border bg-white/80 dark:bg-slate-950/80 p-1 shadow-sm">
        <span className="px-2 text-sm text-muted-foreground">序号</span>
        <button
          onClick={() => onTogglePrefix(true)}
          className="px-2.5 py-1.5 text-xs bg-secondary text-primary rounded-lg hover:bg-secondary/80 transition flex items-center gap-1"
        >
          <Hash className="w-3 h-3" />开
        </button>
        <button
          onClick={() => onTogglePrefix(false)}
          className="px-2.5 py-1.5 text-xs bg-slate-50 dark:bg-slate-900 text-muted-foreground rounded-lg hover:bg-muted/80 transition flex items-center gap-1"
        >
          <Hash className="w-3 h-3" />关
        </button>
      </div>
      <button
        onClick={onReset}
        className="px-3.5 py-2 text-sm border border-border rounded-xl bg-white dark:bg-slate-950 text-muted-foreground hover:bg-muted transition flex items-center gap-1.5 shadow-sm"
      >
        <RotateCcw className="w-3.5 h-3.5" />重置
      </button>
      <button
        onClick={onSave}
        className="px-3.5 py-2 text-sm text-white rounded-xl transition flex items-center gap-1.5 shadow-sm"
        style={{ background: 'var(--gradient-green)' }}
      >
        <Save className="w-3.5 h-3.5" />保存
      </button>
    </div>
  );
}

function ReportHeader({
  reportData,
  onChange
}: {
  reportData: ReportData;
  onChange: (data: ReportData | ((prev: ReportData) => ReportData)) => void;
}) {
  return (
    <div className="tool-surface p-5 md:p-6 bg-[linear-gradient(180deg,rgba(255,255,255,1),rgba(249,251,253,0.98))] dark:bg-[linear-gradient(180deg,rgba(15,23,42,0.96),rgba(7,12,24,0.98))]">
      <div className="mb-4 flex items-center justify-between gap-4">
        <div>
          <div className="tool-section-title">报告标题设置</div>
          <p className="mt-1 text-xs text-muted-foreground">标题、部门和时间范围会同步到右侧预览与导出结果。</p>
        </div>
        <span className="rounded-full bg-secondary px-3 py-1 text-[11px] font-medium text-primary">表头信息</span>
      </div>
      <div className="mb-3">
        <label className="block text-xs font-medium text-muted-foreground mb-1.5">
          周报标题 <span className="text-destructive">*</span>
        </label>
        <input
          type="text"
          value={reportData.title}
          onChange={(e) => onChange((p) => ({ ...p, title: e.target.value }))}
          className="w-full rounded-2xl border border-border bg-white dark:bg-slate-950 px-4 py-3 text-lg font-bold text-foreground shadow-sm transition focus:border-primary focus:ring-2 focus:ring-primary/20"
        />
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <label className="block text-xs font-medium text-muted-foreground mb-1.5">部门名称</label>
          <input
            type="text"
            value={reportData.department}
            onChange={(e) => onChange((p) => ({ ...p, department: e.target.value }))}
            className="w-full rounded-2xl border border-border bg-white dark:bg-slate-950 px-4 py-3 text-sm text-foreground shadow-sm transition focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-muted-foreground mb-1.5">时间范围</label>
          <input
            type="text"
            value={reportData.period}
            onChange={(e) => onChange((p) => ({ ...p, period: e.target.value }))}
            className="w-full rounded-2xl border border-border bg-white dark:bg-slate-950 px-4 py-3 text-sm text-foreground shadow-sm transition focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </div>
      </div>
    </div>
  );
}

function PreviewPanel({
  previewRef,
  reportData,
  scheme,
  bannerImage,
  templateStyle,
  onExportPNG,
  onExportPDF
}: {
  previewRef: React.RefObject<HTMLDivElement>;
  reportData: ReportData;
  scheme: ColorScheme;
  bannerImage: string | null;
  templateStyle: TemplateStyle | null;
  onExportPNG: () => void;
  onExportPDF: () => void;
}) {
  return (
    <div className="w-[430px] border-l border-border/70 bg-[linear-gradient(180deg,rgba(232,238,245,0.9),rgba(240,244,248,0.95))] dark:bg-[linear-gradient(180deg,rgba(15,23,42,0.92),rgba(2,6,23,0.94))] flex flex-col flex-shrink-0 overflow-hidden">
      <div className="border-b border-border/70 bg-white/85 dark:bg-[rgba(15,23,42,0.92)] px-4 py-3 flex items-center justify-between flex-shrink-0 backdrop-blur-sm">
        <h3 className="font-semibold text-foreground text-sm flex items-center gap-2">
          <span className="text-muted-foreground">📄</span>预览纸张
        </h3>
        <span className="rounded-full bg-secondary px-3 py-1 text-[11px] font-medium text-primary">导出预览</span>
      </div>
      <div ref={previewRef} className="flex-1 overflow-y-auto editor-scroll px-5 py-6">
        <div className="mx-auto rounded-[28px] border border-slate-200/80 dark:border-slate-800 bg-white/70 dark:bg-[rgba(2,6,23,0.6)] p-4 shadow-[0_24px_40px_-30px_rgba(15,23,42,0.45)] backdrop-blur-sm">
          <PhonePreview
            reportData={reportData}
            scheme={scheme}
            bannerImage={bannerImage}
            templateStyle={templateStyle}
          />
        </div>
      </div>
      <div className="border-t border-border/70 bg-white/88 dark:bg-[rgba(15,23,42,0.94)] p-4 flex-shrink-0 backdrop-blur-sm">
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={onExportPNG}
            data-testid="export-png-button"
            className="py-2.5 text-white rounded-xl transition text-sm font-medium flex items-center justify-center gap-1.5 shadow-sm"
            style={{ background: 'var(--gradient-green)' }}
          >
            <Image className="w-4 h-4" />导出 PNG
          </button>
          <button
            onClick={onExportPDF}
            data-testid="export-pdf-button"
            className="py-2.5 text-white rounded-xl transition text-sm font-medium flex items-center justify-center gap-1.5 shadow-sm"
            style={{ background: 'var(--gradient-gold)' }}
          >
            <FileText className="w-4 h-4" />导出 PDF
          </button>
        </div>
      </div>
    </div>
  );
}

function Footer() {
  return (
    <footer className="w-full py-4 px-4 text-center text-xs text-muted-foreground border-t border-border/70 bg-white/70 dark:bg-slate-950/80 backdrop-blur-sm">
      <span>© 2026 龙岗区政数服务和数据管理局</span>
      <span className="mx-2">·</span>
      <span className="text-muted-foreground/70">v{APP_VERSION}</span>
    </footer>
  );
}

export default Index;
