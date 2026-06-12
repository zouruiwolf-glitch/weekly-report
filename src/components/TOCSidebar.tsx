import { Section, getLevelPrefix, getLevelLabel } from '@/lib/report-types';
import { ChevronRight, ChevronLeft, Compass, GripVertical } from 'lucide-react';
import { useState, useCallback, useRef, useEffect } from 'react';
import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from '@/components/ui/tooltip';

interface TOCSidebarProps {
  sections: Section[];
  onScrollTo: (id: number) => void;
  activeSectionId?: number | null;
  onReorder?: (sections: Section[]) => void;
}

interface DragItem {
  section: Section;
  sourcePath: number[];
  sourceDepth: number;
}

interface DropTarget {
  sectionId: number;
  position: 'before' | 'after' | 'child';
  depth: number;
}

const TOCSidebar = ({ sections, onScrollTo, activeSectionId, onReorder }: TOCSidebarProps) => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [draggedItem, setDraggedItem] = useState<DragItem | null>(null);
  const [dropTarget, setDropTarget] = useState<DropTarget | null>(null);
  const [expandedIds, setExpandedIds] = useState<Set<number>>(() => {
    const allIds = new Set<number>();
    const collectIds = (items: Section[]) => {
      items.forEach(item => {
        allIds.add(item.id);
        if (item.children?.length) collectIds(item.children);
      });
    };
    collectIds(sections);
    return allIds;
  });

  // 使用 ref 存储 DOM 元素引用
  const itemRefs = useRef<Map<number, HTMLDivElement>>(new Map());
  const containerRef = useRef<HTMLDivElement>(null);

  const toggleExpand = (id: number) => {
    setExpandedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleAll = () => {
    const allIds = new Set<number>();
    const collectIds = (items: Section[]) => {
      items.forEach(item => {
        allIds.add(item.id);
        if (item.children?.length) collectIds(item.children);
      });
    };
    collectIds(sections);
    
    if (expandedIds.size >= allIds.size) {
      setExpandedIds(new Set());
    } else {
      setExpandedIds(allIds);
    }
  };

  const isAllExpanded = () => {
    const allIds = new Set<number>();
    const collectIds = (items: Section[]) => {
      items.forEach(item => {
        if (item.children?.length) {
          allIds.add(item.id);
          collectIds(item.children);
        }
      });
    };
    collectIds(sections);
    return allIds.size > 0 && expandedIds.size >= allIds.size;
  };

  // 获取板块在树中的路径
  const findSectionPath = useCallback((items: Section[], id: number, path: number[] = []): number[] | null => {
    for (let i = 0; i < items.length; i++) {
      if (items[i].id === id) {
        return [...path, i];
      }
      if (items[i].children?.length) {
        const childPath = findSectionPath(items[i].children!, id, [...path, i]);
        if (childPath) return childPath;
      }
    }
    return null;
  }, []);

  // 根据路径获取板块
  const getSectionByPath = useCallback((items: Section[], path: number[]): Section | null => {
    let current: Section | undefined = items[path[0]];
    for (let i = 1; i < path.length; i++) {
      if (!current?.children) return null;
      current = current.children[path[i]];
    }
    return current || null;
  }, []);

  // 从树中移除板块
  const removeSectionByPath = useCallback((items: Section[], path: number[]): Section[] => {
    const newItems = [...items];
    if (path.length === 1) {
      newItems.splice(path[0], 1);
    } else {
      const parentPath = path.slice(0, -1);
      const parent = getSectionByPath(newItems, parentPath);
      if (parent?.children) {
        parent.children = [...parent.children];
        parent.children.splice(path[path.length - 1], 1);
      }
    }
    return newItems;
  }, [getSectionByPath]);

  // 将板块插入到指定位置
  const insertSection = useCallback((items: Section[], section: Section, targetPath: number[], position: 'before' | 'after' | 'child'): Section[] => {
    const newItems = JSON.parse(JSON.stringify(items)) as Section[];
    
    if (position === 'child') {
      const target = getSectionByPath(newItems, targetPath);
      if (target) {
        if (!target.children) target.children = [];
        target.children.push({ ...section, level: (target.level + 1) as 1 | 2 | 3 | 4 });
      }
    } else {
      const parentPath = targetPath.slice(0, -1);
      const index = targetPath[targetPath.length - 1];
      
      if (parentPath.length === 0) {
        const insertIndex = position === 'before' ? index : index + 1;
        newItems.splice(insertIndex, 0, section);
      } else {
        const parent = getSectionByPath(newItems, parentPath);
        if (parent?.children) {
          const insertIndex = position === 'before' ? index : index + 1;
          parent.children.splice(insertIndex, 0, { ...section, level: parent.level + 1 as 1 | 2 | 3 | 4 });
        }
      }
    }
    
    return newItems;
  }, [getSectionByPath]);

  // 检查是否是自己的后代
  const isDescendant = useCallback((parent: Section, childId: number): boolean => {
    if (parent.id === childId) return true;
    if (parent.children) {
      return parent.children.some(c => isDescendant(c, childId));
    }
    return false;
  }, []);

  // 计算放置位置 - 基于鼠标相对于元素的位置
  const calculateDropPosition = (
    mouseY: number, 
    rect: DOMRect, 
    hasChildren: boolean,
    isExpanded: boolean,
    depth: number
  ): 'before' | 'after' | 'child' => {
    const relativeY = mouseY - rect.top;
    const height = rect.height;
    
    // 上 25%: 放在前面
    if (relativeY < height * 0.25) {
      return 'before';
    }
    
    // 下 25%: 放在后面
    if (relativeY > height * 0.75) {
      return 'after';
    }
    
    // 中间 50%: 作为子项（只要层级小于4）
    if (depth < 4) {
      return 'child';
    }
    
    return 'after';
  };

  const handleDragStart = (e: React.DragEvent, section: Section, path: number[], depth: number) => {
    setDraggedItem({ section, sourcePath: path, sourceDepth: depth });
    e.dataTransfer.effectAllowed = 'move';
    
    // 设置拖拽图像
    const dragImage = document.createElement('div');
    dragImage.textContent = section.title || '未命名';
    dragImage.style.cssText = 'padding: 8px 16px; background: linear-gradient(135deg, #3b82f6, #2563eb); color: white; border-radius: 6px; font-size: 13px; box-shadow: 0 4px 12px rgba(0,0,0,0.2); border: 2px solid rgba(255,255,255,0.2);';
    document.body.appendChild(dragImage);
    e.dataTransfer.setDragImage(dragImage, 10, 10);
    setTimeout(() => document.body.removeChild(dragImage), 0);
  };

  const handleDragEnd = () => {
    setDraggedItem(null);
    setDropTarget(null);
  };

  const handleDragOver = useCallback((e: React.DragEvent, section: Section, depth: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    
    if (!draggedItem || draggedItem.section.id === section.id) {
      setDropTarget(null);
      return;
    }

    // 检查是否拖入到自己的子板块中
    if (isDescendant(draggedItem.section, section.id)) {
      setDropTarget(null);
      return;
    }

    const element = itemRefs.current.get(section.id);
    if (!element) return;

    const rect = element.getBoundingClientRect();
    const hasChildren = section.children?.length > 0;
    const isExpanded = expandedIds.has(section.id);
    
    const position = calculateDropPosition(e.clientY, rect, hasChildren, isExpanded, depth);
    
    setDropTarget({
      sectionId: section.id,
      position,
      depth
    });
  }, [draggedItem, expandedIds, isDescendant]);

  const handleDrop = (e: React.DragEvent, targetSection: Section, targetPath: number[]) => {
    e.preventDefault();
    
    if (!draggedItem || !dropTarget) {
      handleDragEnd();
      return;
    }

    if (draggedItem.section.id === targetSection.id) {
      handleDragEnd();
      return;
    }

    if (isDescendant(draggedItem.section, targetSection.id)) {
      handleDragEnd();
      return;
    }

    let newSections = JSON.parse(JSON.stringify(sections)) as Section[];
    
    // 移除源板块
    newSections = removeSectionByPath(newSections, draggedItem.sourcePath);
    
    // 重新计算目标路径
    const newTargetPath = findSectionPath(newSections, targetSection.id);
    if (!newTargetPath) {
      handleDragEnd();
      return;
    }

    // 执行插入
    newSections = insertSection(newSections, draggedItem.section, newTargetPath, dropTarget.position);

    onReorder?.(newSections);
    handleDragEnd();
  };

  // 获取放置位置的提示文字
  const getDropHint = (position: 'before' | 'after' | 'child', level: number): string => {
    const levelName = getLevelLabel(level);
    switch (position) {
      case 'before':
        return `移到${levelName}前面`;
      case 'after':
        return `移到${levelName}后面`;
      case 'child':
        return `作为${levelName}子项`;
    }
  };

  const renderItems = (items: Section[], depth: number, path: number[] = []) => {
    return items.map((section, idx) => {
      const currentPath = [...path, idx];
      const prefix = section.showPrefix !== false ? getLevelPrefix(depth, idx) : '';
      const hasChildren = section.children?.length > 0;
      const isExpanded = expandedIds.has(section.id);
      const isActive = activeSectionId === section.id;
      const isDragOver = dropTarget?.sectionId === section.id;
      const isDragging = draggedItem?.section.id === section.id;

      return (
        <div key={section.id}>
          {/* 上方放置指示线 */}
          {isDragOver && dropTarget?.position === 'before' && (
            <div className="h-1 bg-primary rounded-full my-0.5 animate-pulse shadow-sm" />
          )}
          
          <div
            ref={el => {
              if (el) itemRefs.current.set(section.id, el);
              else itemRefs.current.delete(section.id);
            }}
            className={`
              flex items-center gap-1.5 px-3 py-2 rounded-xl cursor-pointer transition-all text-sm group relative border
              ${isActive ? 'bg-secondary text-primary font-medium border-primary/20 shadow-sm' : 'border-transparent hover:bg-white dark:hover:bg-slate-900 hover:border-border/70'}
              ${isDragging ? 'opacity-30' : ''}
              ${isDragOver ? 'bg-primary/10' : ''}
            `}
            style={{ paddingLeft: `${12 + depth * 12}px` }}
            draggable
            onDragStart={(e) => handleDragStart(e, section, currentPath, depth)}
            onDragEnd={handleDragEnd}
            onDragOver={(e) => handleDragOver(e, section, depth)}
            onDrop={(e) => handleDrop(e, section, currentPath)}
            onClick={() => onScrollTo(section.id)}
          >
            <GripVertical className="w-3 h-3 text-muted-foreground/40 cursor-grab flex-shrink-0 group-hover:text-muted-foreground/70" />
            {hasChildren ? (
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  toggleExpand(section.id);
                }} 
                className="p-0.5 text-muted-foreground hover:text-foreground transition-colors"
              >
                <ChevronRight className={`w-3 h-3 transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
              </button>
            ) : (
              <span className="w-3" />
            )}
            <TooltipProvider delayDuration={300}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="flex-1 flex items-center gap-1.5 min-w-0">
                    {prefix && <span className="text-primary font-bold text-[11px] flex-shrink-0">{prefix}</span>}
                    <span className="text-foreground truncate text-[13px]">{section.title}</span>
                  </div>
                </TooltipTrigger>
                <TooltipContent side="right" className="max-w-xs">
                  <p className="text-sm">{section.title}</p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
            
            {/* 放置位置提示标签 */}
            {isDragOver && (
              <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] px-2 py-0.5 bg-primary text-white rounded-full whitespace-nowrap z-10 shadow-sm font-medium">
                {getDropHint(dropTarget.position, section.level)}
              </span>
            )}
          </div>
          
          {/* 下方放置指示线 */}
          {isDragOver && dropTarget?.position === 'after' && (
            <div className="h-1 bg-primary rounded-full my-0.5 animate-pulse shadow-sm" />
          )}
          
          {/* 子项放置区域指示 */}
          {isDragOver && dropTarget?.position === 'child' && (
            <div className="ml-4 mt-1 mb-1 pl-2 border-l-2 border-primary/40">
              <div className="text-[10px] text-primary/70 px-2 py-1 bg-primary/5 rounded border border-primary/20">
                放置在此处作为子项
              </div>
            </div>
          )}
          
          {hasChildren && isExpanded && (
            <div className="mt-0.5">
              {renderItems(section.children, depth + 1, currentPath)}
            </div>
          )}
        </div>
      );
    });
  };

  // 清理 refs
  useEffect(() => {
    const refs = itemRefs.current;
    return () => {
      refs.clear();
    };
  }, []);

  if (isCollapsed) {
    return (
      <div className="w-12 bg-white/90 dark:bg-slate-950 border-r border-border/80 flex flex-col items-center py-3 backdrop-blur-sm">
        <button
          onClick={() => setIsCollapsed(false)}
          className="p-2 text-muted-foreground hover:text-primary hover:bg-secondary rounded-xl transition"
          title="展开导航栏"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
        <div className="mt-2 flex flex-col items-center gap-1">
          <Compass className="w-4 h-4 text-primary" />
        </div>
      </div>
    );
  }

  return (
    <div className="w-60 bg-white/92 dark:bg-slate-950 border-r border-border/80 flex flex-col backdrop-blur-sm">
      <div className="border-b border-border/80 bg-[linear-gradient(180deg,rgba(255,255,255,0.96),rgba(244,247,251,0.92))] dark:bg-[linear-gradient(180deg,rgba(15,23,42,0.98),rgba(7,12,24,0.98))] px-3 py-3 flex items-center justify-between">
        <h3 className="font-semibold text-foreground text-sm flex items-center gap-2 tracking-[0.04em]">
          <Compass className="w-4 h-4 text-primary" />
          目录导航
        </h3>
        <div className="flex items-center gap-1">
          <button
            onClick={toggleAll}
            className="text-[10px] text-muted-foreground hover:text-primary px-2 py-1 rounded-lg hover:bg-secondary transition"
            title={isAllExpanded() ? "收起全部" : "展开全部"}
          >
            {isAllExpanded() ? '收起' : '展开'}
          </button>
          <button
            onClick={() => setIsCollapsed(true)}
            className="p-1.5 text-muted-foreground hover:text-primary hover:bg-secondary rounded-lg transition ml-1"
            title="折叠导航栏"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
      <div ref={containerRef} className="flex-1 overflow-y-auto editor-scroll p-2.5 space-y-1 bg-[rgba(248,250,252,0.7)] dark:bg-slate-950/40">
        {renderItems(sections, 0)}
      </div>
    </div>
  );
};

export default TOCSidebar;
