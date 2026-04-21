import { Section, ColorScheme, getLevelPrefix, getLevelLabel, getProgressColor, COLOR_PALETTE } from '@/lib/report-types';
import { Plus, Trash2, GripVertical, ChevronDown, ChevronRight, Maximize2, Minimize2, Scissors } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';

interface SectionEditorProps {
  section: Section;
  index: number;
  depth: number;
  scheme: ColorScheme;
  onUpdate: (id: number, field: string, value: unknown) => void;
  onUpdateBatch?: (id: number, updates: Record<string, unknown>) => void;
  onAddChild: (parentId: number) => void;
  onAddSibling: (sectionId: number) => void;
  onDelete: (id: number) => void;
  onDemote?: (sectionId: number) => void;
  onPromote?: (sectionId: number) => void;
}

const SectionEditor = ({ section, index, depth, scheme, onUpdate, onUpdateBatch, onAddChild, onAddSibling, onDelete, onDemote, onPromote }: SectionEditorProps) => {
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [showSplitDialog, setShowSplitDialog] = useState(false);
  const [splitDelimiter, setSplitDelimiter] = useState('；');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const sectionColor = section.customColor || scheme.colors[Math.min(depth, 3)];
  const prefix = section.showPrefix !== false ? getLevelPrefix(depth, index) : '';
  const levelLabel = getLevelLabel(section.level);
  const canAddChild = section.level < 4;
  const hasChildren = section.children?.length > 0;
  const isDeepLevel = section.level >= 3;

  // 拆分内容为子板块
  const handleSplitContent = () => {
    if (!section.content || !splitDelimiter) return;
    
    // 使用正则表达式拆分，保留分隔符
    const regex = new RegExp(`(${splitDelimiter})`, 'g');
    const parts = section.content.split(regex).filter(part => part.trim());
    
    // 将分隔符与前一个内容合并
    const mergedParts: string[] = [];
    for (let i = 0; i < parts.length; i++) {
      if (parts[i] === splitDelimiter) {
        // 分隔符，合并到前一个部分
        if (mergedParts.length > 0) {
          mergedParts[mergedParts.length - 1] += parts[i];
        }
      } else {
        // 内容部分
        if (i + 1 < parts.length && parts[i + 1] === splitDelimiter) {
          // 下一个是分隔符，先保留
          mergedParts.push(parts[i]);
        } else {
          // 没有分隔符，直接添加
          mergedParts.push(parts[i]);
        }
      }
    }
    
    // 过滤掉空内容
    const finalParts = mergedParts.filter(part => part.trim()).map(part => part.trim());
    
    if (finalParts.length <= 1) {
      alert('未找到分隔符，无法拆分');
      return;
    }
    
    // 创建子板块 - 拆分后的内容作为标题，内容为空
    const newChildren: Section[] = finalParts.map((part, idx) => ({
      id: Date.now() + idx,
      title: part, // 拆分后的内容作为标题
      level: (section.level + 1) as 1 | 2 | 3 | 4,
      content: '', // 内容为空
      hasProgress: false, // 默认不启用进度
      progress: 0,
      customColor: null,
      showPrefix: false,
      children: [],
    }));

    // 使用批量更新，一次性更新 children 和 content
    if (onUpdateBatch) {
      onUpdateBatch(section.id, {
        children: [...(section.children || []), ...newChildren],
        content: ''
      });
    } else {
      // 降级方案：分别更新
      onUpdate(section.id, 'children', [...(section.children || []), ...newChildren]);
      onUpdate(section.id, 'content', '');
    }

    setShowSplitDialog(false);
  };

  // 自动调整 textarea 高度
  const adjustTextareaHeight = (element: HTMLTextAreaElement) => {
    element.style.height = 'auto';
    element.style.height = Math.min(element.scrollHeight, 400) + 'px';
  };

  useEffect(() => {
    if (textareaRef.current && isExpanded) {
      adjustTextareaHeight(textareaRef.current);
    }
  }, [isExpanded, section.content, section.title]);

  return (
    <div
      className="bg-card rounded-xl shadow-soft transition-all hover:shadow-card"
      style={{ marginLeft: depth * 20, borderLeft: `3px solid ${sectionColor}` }}
      data-section-id={section.id}
    >
      <div className="p-4">
        <div className="flex items-start gap-2">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2">
              {/* Collapse toggle */}
              {(hasChildren || section.content) && (
                <button
                  onClick={() => setCollapsed(!collapsed)}
                  className="p-0.5 text-muted-foreground hover:text-foreground transition flex-shrink-0"
                >
                  {collapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>
              )}
              <span
                className="text-[11px] px-2 py-0.5 rounded font-medium flex-shrink-0"
                style={{ background: `${sectionColor}18`, color: sectionColor }}
              >
                {levelLabel}
              </span>
              {prefix && <span className="font-bold text-sm flex-shrink-0" style={{ color: sectionColor }}>{prefix}</span>}
              {!isDeepLevel && (
                <input
                  type="text"
                  value={section.title}
                  onChange={(e) => onUpdate(section.id, 'title', e.target.value)}
                  className="flex-1 font-medium text-foreground border-b border-transparent hover:border-border focus:border-primary focus:outline-none bg-transparent text-sm min-w-[80px]"
                />
              )}
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  const newValue = section.showPrefix === false ? true : false;
                  onUpdate(section.id, 'showPrefix', newValue);
                }}
                type="button"
                className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-[11px] transition-all flex-shrink-0 ${
                  section.showPrefix !== false ? 'bg-secondary text-primary font-medium' : 'bg-muted text-muted-foreground'
                }`}>
                <span className="text-[10px]">#️⃣</span>
                <span>序号</span>
              </button>
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onUpdate(section.id, 'hasProgress', !section.hasProgress);
                }}
                type="button"
                className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-[11px] transition-all flex-shrink-0 ${
                  section.hasProgress ? 'bg-secondary text-primary font-medium' : 'bg-muted text-muted-foreground'
                }`}>
                <span className="text-[10px]">📊</span>
                <span>进度条</span>
              </button>
              <div className="relative flex-shrink-0">
                <div
                  className={`w-5 h-5 rounded-full cursor-pointer transition-all border-2 hover:scale-110 ${
                    section.customColor ? 'border-primary' : 'border-border'
                  }`}
                  style={{ background: sectionColor }}
                  onClick={() => setShowColorPicker(!showColorPicker)}
                />
                {showColorPicker && (
                  <div className="absolute right-0 top-7 z-20 bg-card rounded-xl shadow-elevated p-3 border border-border w-56"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="grid grid-cols-6 gap-1.5">
                      {COLOR_PALETTE.map((color) => (
                        <div
                          key={color}
                          className="w-7 h-7 rounded-full cursor-pointer hover:scale-110 transition border border-border/20"
                          style={{ background: color }}
                          onClick={(e) => {
                            e.stopPropagation();
                            onUpdate(section.id, 'customColor', color);
                            setShowColorPicker(false);
                          }}
                        />
                      ))}
                    </div>
                    {section.customColor && (
                      <button
                        onClick={(e) => { e.stopPropagation(); onUpdate(section.id, 'customColor', null); setShowColorPicker(false); }}
                        className="mt-2 text-xs text-muted-foreground hover:text-foreground w-full text-center"
                      >
                        重置为默认颜色
                      </button>
                    )}
                  </div>
                )}
              </div>
              <button
                onClick={() => onDelete(section.id)}
                className="p-1 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded transition flex-shrink-0"
                title="删除"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
            {!collapsed && (
              <>
                {/* 拆分内容功能 */}
                {section.content && canAddChild && (
                  <div className="mb-2">
                    {!showSplitDialog ? (
                      <button
                        onClick={() => setShowSplitDialog(true)}
                        className="flex items-center gap-1 px-2 py-1 text-xs text-muted-foreground hover:text-primary hover:bg-secondary/50 rounded transition"
                        title="拆分内容为子板块"
                      >
                        <Scissors className="w-3 h-3" />
                        拆分内容
                      </button>
                    ) : (
                      <div className="flex items-center gap-2 p-2 bg-muted rounded-lg">
                        <span className="text-xs text-muted-foreground">分隔符:</span>
                        <input
                          type="text"
                          value={splitDelimiter}
                          onChange={(e) => setSplitDelimiter(e.target.value)}
                          placeholder="输入分隔符"
                          className="w-16 px-2 py-1 text-xs border border-border rounded bg-card"
                        />
                        <button
                          onClick={handleSplitContent}
                          className="px-2 py-1 text-xs bg-primary text-primary-foreground rounded hover:opacity-90 transition"
                        >
                          确认拆分
                        </button>
                        <button
                          onClick={() => setShowSplitDialog(false)}
                          className="px-2 py-1 text-xs text-muted-foreground hover:text-foreground transition"
                        >
                          取消
                        </button>
                      </div>
                    )}
                  </div>
                )}
                {isDeepLevel ? (
                  <div className="relative">
                    <textarea
                      ref={textareaRef}
                      value={section.title + (section.content ? '\n' + section.content : '')}
                      onChange={(e) => {
                        const lines = e.target.value.split('\n');
                        const newTitle = lines[0] || '';
                        const newContent = lines.slice(1).join('\n');
                        onUpdate(section.id, 'title', newTitle);
                        onUpdate(section.id, 'content', newContent);
                        if (isExpanded && textareaRef.current) {
                          adjustTextareaHeight(textareaRef.current);
                        }
                      }}
                      placeholder={`请输入${levelLabel}内容（第一行为标题）...`}
                      rows={isExpanded ? undefined : 3}
                      style={isExpanded ? { minHeight: '120px', maxHeight: '400px' } : undefined}
                      className={`w-full text-sm text-muted-foreground border border-border rounded-lg p-2.5 focus:ring-2 focus:ring-primary/20 focus:border-primary bg-card transition ${isExpanded ? 'resize-y' : 'resize-none'}`}
                    />
                    <button
                      onClick={() => setIsExpanded(!isExpanded)}
                      className="absolute bottom-2 right-2 p-1 text-muted-foreground hover:text-primary hover:bg-secondary rounded transition"
                      title={isExpanded ? '收起' : '展开'}
                    >
                      {isExpanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                ) : (
                  <div className="relative">
                    <textarea
                      ref={textareaRef}
                      value={section.content}
                      onChange={(e) => {
                        onUpdate(section.id, 'content', e.target.value);
                        if (isExpanded && textareaRef.current) {
                          adjustTextareaHeight(textareaRef.current);
                        }
                      }}
                      placeholder={`请输入${levelLabel}内容...`}
                      rows={isExpanded ? undefined : 2}
                      style={isExpanded ? { minHeight: '80px', maxHeight: '400px' } : undefined}
                      className={`w-full text-sm text-muted-foreground border border-border rounded-lg p-2.5 focus:ring-2 focus:ring-primary/20 focus:border-primary bg-card transition ${isExpanded ? 'resize-y' : 'resize-none'}`}
                    />
                    <button
                      onClick={() => setIsExpanded(!isExpanded)}
                      className="absolute bottom-2 right-2 p-1 text-muted-foreground hover:text-primary hover:bg-secondary rounded transition"
                      title={isExpanded ? '收起' : '展开'}
                    >
                      {isExpanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                )}
                {section.hasProgress && (
                  <div className="flex items-center gap-3 bg-muted rounded-lg p-3 mt-2">
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={section.progress}
                      onChange={(e) => onUpdate(section.id, 'progress', parseInt(e.target.value))}
                      className="flex-1 h-2 bg-border rounded-lg appearance-none cursor-pointer progress-slider"
                      style={{ color: getProgressColor(section.progress) }}
                    />
                    <div className="flex items-center gap-2">
                      <span
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: getProgressColor(section.progress) }}
                      />
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={section.progress}
                        onChange={(e) => {
                          const value = parseInt(e.target.value) || 0;
                          onUpdate(section.id, 'progress', Math.min(100, Math.max(0, value)));
                        }}
                        className="w-14 text-sm font-bold text-center bg-card border border-border rounded px-1 py-1 focus:ring-2 focus:ring-primary/20 focus:border-primary focus:outline-none"
                        style={{ color: getProgressColor(section.progress) }}
                      />
                      <span className="text-sm font-bold" style={{ color: getProgressColor(section.progress) }}>%</span>
                    </div>
                    <div className="flex gap-1">
                      {[{ label: '过半', value: 50 }, { label: '完成', value: 100 }].map((btn) => (
                        <button
                          key={btn.label}
                          onClick={() => onUpdate(section.id, 'progress', btn.value)}
                          className="px-2 py-1 text-[11px] bg-card border border-border rounded hover:bg-secondary transition text-foreground"
                        >
                          {btn.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
      {!collapsed && hasChildren && (
        <div className="border-t border-border/50 py-2 px-2 space-y-2">
          {section.children.map((child, idx) => (
            <SectionEditor
              key={child.id}
              section={child}
              index={idx}
              depth={depth + 1}
              scheme={scheme}
              onUpdate={onUpdate}
              onUpdateBatch={onUpdateBatch}
              onAddChild={onAddChild}
              onAddSibling={onAddSibling}
              onDelete={onDelete}
              onDemote={onDemote}
              onPromote={onPromote}
            />
          ))}
        </div>
      )}
      {!collapsed && (
        <div className="flex items-center justify-center py-2 border-t border-dashed border-border/50 gap-2">
          <button
            onClick={() => onAddSibling(section.id)}
            className="flex items-center gap-1 px-3 py-1 text-xs text-muted-foreground hover:text-primary hover:bg-secondary/50 rounded transition"
          >
            <Plus className="w-3 h-3" />
            增加同级
          </button>
          {canAddChild && (
            <button
              onClick={() => onAddChild(section.id)}
              className="flex items-center gap-1 px-3 py-1 text-xs text-muted-foreground hover:text-primary hover:bg-secondary/50 rounded transition"
            >
              <Plus className="w-3 h-3" />
              增加下级
            </button>
          )}
          <button
            onClick={() => onPromote?.(section.id)}
            className="flex items-center gap-1 px-3 py-1 text-xs text-muted-foreground hover:text-primary hover:bg-secondary/50 rounded transition disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={!onPromote || section.level <= 1}
          >
            <ChevronRight className="w-3 h-3 rotate-[-90deg]" />
            级别上升
          </button>
          <button
            onClick={() => onDemote?.(section.id)}
            className="flex items-center gap-1 px-3 py-1 text-xs text-muted-foreground hover:text-primary hover:bg-secondary/50 rounded transition disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={!onDemote || section.level >= 4 || index === 0}
          >
            <ChevronRight className="w-3 h-3 rotate-90" />
            级别下降
          </button>
        </div>
      )}
    </div>
  );
};

export default SectionEditor;
